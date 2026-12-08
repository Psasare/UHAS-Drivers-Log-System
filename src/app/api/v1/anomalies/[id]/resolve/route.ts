import { NextResponse } from "next/server";
import { withTransaction } from "@/lib/db";
import { recordAuditLog } from "@/lib/audit";
import { ADMIN_MANAGER_ROLES, requireRole } from "@/lib/auth/rbac";
import { isUuid } from "@/lib/validation";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES = new Set(["acknowledged", "resolved", "dismissed"]);

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const authResult = await requireRole(ADMIN_MANAGER_ROLES);
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  if (!isUuid(id)) {
    return NextResponse.json({ error: "Invalid anomaly id." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const status = body?.status;
  if (typeof status !== "string" || !ALLOWED_STATUSES.has(status)) {
    return NextResponse.json(
      { error: "status must be 'acknowledged', 'resolved', or 'dismissed'." },
      { status: 400 }
    );
  }

  const updated = await withTransaction(async (client) => {
    const existing = await client.query(`SELECT id, status FROM public.anomaly_flags WHERE id = $1 LIMIT 1`, [id]);
    if (!existing.rows[0]) return null;

    const markResolvedNow = status === "resolved" || status === "dismissed";
    const res = await client.query(
      `UPDATE public.anomaly_flags
       SET status = $2,
           resolved_by = $3,
           resolved_at = CASE WHEN $4::boolean THEN NOW() ELSE resolved_at END
       WHERE id = $1
       RETURNING *`,
      [id, status, authResult.user.id, markResolvedNow]
    );

    await recordAuditLog(
      {
        actorId: authResult.user.id,
        actorRole: authResult.user.role,
        action: `ANOMALY_${status.toUpperCase()}`,
        entityType: "anomaly_flag",
        entityId: id,
        beforeData: { status: existing.rows[0].status },
        afterData: { status },
        request,
      },
      client
    );
    return res.rows[0];
  });

  if (!updated) return NextResponse.json({ error: "Anomaly not found." }, { status: 404 });
  return NextResponse.json({ anomaly: updated });
}
