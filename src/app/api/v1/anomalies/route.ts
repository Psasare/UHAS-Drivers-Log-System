import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAuthUser } from "@/lib/auth/rbac";
import { optionalString } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const authResult = await requireAuthUser();
  if (!authResult.ok) return authResult.response;

  const { user } = authResult;
  const { searchParams } = new URL(request.url);
  const statusFilter = optionalString(searchParams.get("status"));

  const params: unknown[] = [];
  const clauses: string[] = ["1=1"];

  if (user.role === "driver") {
    params.push(user.id);
    clauses.push(`a.driver_id = $${params.length}`);
  } else if (user.role === "department_head") {
    if (!user.department_id) {
      return NextResponse.json({ anomalies: [] });
    }
    params.push(user.department_id);
    clauses.push(`v.assigned_department_id = $${params.length}`);
  }

  if (statusFilter && ["open", "acknowledged", "resolved", "dismissed"].includes(statusFilter)) {
    params.push(statusFilter);
    clauses.push(`a.status = $${params.length}`);
  }

  const { rows } = await query(
    `SELECT
       a.id,
       a.vehicle_id,
       v.registration_number AS vehicle_registration,
       a.driver_id,
       u.full_name AS driver_name,
       a.fuel_entry_id,
       a.trip_id,
       a.flag_type,
       a.severity,
       a.details_json,
       a.driver_explanation,
       a.status,
       a.resolved_by,
       a.resolved_at::text,
       a.created_at::text
     FROM public.anomaly_flags a
     JOIN public.vehicles v ON v.id = a.vehicle_id
     LEFT JOIN public.users u ON u.id = a.driver_id
     WHERE ${clauses.join(" AND ")}
     ORDER BY (a.status = 'open') DESC, a.created_at DESC
     LIMIT 100`,
    params
  );

  return NextResponse.json({ anomalies: rows });
}
