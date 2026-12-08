import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAuthUser } from "@/lib/auth/rbac";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const authResult = await requireAuthUser();
  if (!authResult.ok) return authResult.response;

  const { user } = authResult;
  const { searchParams } = new URL(request.url);
  const unreadOnly = searchParams.get("unread") === "true";

  const params: unknown[] = [];
  const clauses: string[] = ["1=1"];

  if (user.role === "driver") {
    params.push(user.id);
    clauses.push(`target_user_id = $${params.length}`);
  } else if (user.role === "department_head") {
    if (!user.department_id) return NextResponse.json({ alerts: [] });
    params.push(user.department_id);
    clauses.push(`(department_id = $${params.length} OR target_user_id = $${params.length + 1})`);
    params.push(user.id);
  }

  if (unreadOnly) {
    clauses.push("is_read = FALSE");
  }

  const { rows } = await query(
    `SELECT id, target_role, target_user_id, department_id, alert_type,
            title, message, entity_type, entity_id, due_date::text,
            is_read, sent_channels_json, created_at::text
     FROM public.alerts
     WHERE ${clauses.join(" AND ")}
     ORDER BY is_read ASC, created_at DESC
     LIMIT 100`,
    params
  );

  return NextResponse.json({ alerts: rows });
}
