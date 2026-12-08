import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireRole } from "@/lib/auth/rbac";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const authResult = await requireRole(["fleet_officer", "it_admin", "management_auditor"]);
  if (!authResult.ok) return authResult.response;

  const { searchParams } = new URL(request.url);
  const rawLimit = Number(searchParams.get("limit") ?? "50");
  const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(Math.trunc(rawLimit), 1), 200) : 50;

  const { rows } = await query(
    `SELECT
       a.id,
       a.actor_id,
       u.full_name AS actor_name,
       u.email AS actor_email,
       a.actor_role,
       a.action,
       a.entity_type,
       a.entity_id,
       a.before_data,
       a.after_data,
       a.ip_address::text AS ip_address,
       a.occurred_at
     FROM public.audit_logs a
     LEFT JOIN public.users u ON u.id = a.actor_id
     ORDER BY a.occurred_at DESC, a.id DESC
     LIMIT $1`,
    [limit]
  );

  return NextResponse.json({ audit_logs: rows });
}
