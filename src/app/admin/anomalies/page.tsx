import { auth } from "@/lib/auth/server";
import { ADMIN_MANAGER_ROLES } from "@/lib/auth/rbac";
import { query, syncFleetUser } from "@/lib/db";
import { AnomaliesManager, type AdminAnomalyItem } from "./anomalies-manager";

export const dynamic = "force-dynamic";

export default async function AdminAnomaliesPage() {
  const { data: session } = await auth.getSession();
  const user = await syncFleetUser(session!.user);
  const canManage = ADMIN_MANAGER_ROLES.includes(user.role);

  const scopeParams: unknown[] = [];
  let scopeSql = "";
  if (user.role === "department_head") {
    scopeParams.push(user.department_id ?? "00000000-0000-0000-0000-000000000000");
    scopeSql = "WHERE v.assigned_department_id = $1";
  }

  const { rows } = await query<AdminAnomalyItem>(
    `SELECT
       a.id,
       v.registration_number AS vehicle_registration,
       u.full_name AS driver_name,
       a.flag_type,
       a.severity,
       a.details_json,
       a.driver_explanation,
       a.status,
       a.created_at::text
     FROM public.anomaly_flags a
     JOIN public.vehicles v ON v.id = a.vehicle_id
     LEFT JOIN public.users u ON u.id = a.driver_id
     ${scopeSql}
     ORDER BY (a.status = 'open') DESC, a.created_at DESC
     LIMIT 100`,
    scopeParams
  );

  return <AnomaliesManager initialAnomalies={rows} canManage={canManage} />;
}
