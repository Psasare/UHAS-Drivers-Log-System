import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAuthUser } from "@/lib/auth/rbac";
import { isUuid } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  const authResult = await requireAuthUser();
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  if (!isUuid(id)) {
    return NextResponse.json({ error: "Invalid alert id." }, { status: 400 });
  }

  const { user } = authResult;
  const params: unknown[] = [id];
  let scopeSql = "";
  if (user.role === "driver") {
    params.push(user.id);
    scopeSql = `AND target_user_id = $${params.length}`;
  } else if (user.role === "department_head") {
    params.push(user.department_id ?? "00000000-0000-0000-0000-000000000000");
    scopeSql = `AND department_id = $${params.length}`;
  }

  const { rows } = await query(
    `UPDATE public.alerts SET is_read = TRUE WHERE id = $1 ${scopeSql} RETURNING id, is_read`,
    params
  );

  if (!rows[0]) {
    return NextResponse.json({ error: "Alert not found." }, { status: 404 });
  }
  return NextResponse.json({ alert: rows[0] });
}
