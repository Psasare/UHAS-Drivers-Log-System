import { auth } from "@/lib/auth/server";
import { ADMIN_MANAGER_ROLES } from "@/lib/auth/rbac";
import { query, syncFleetUser } from "@/lib/db";
import { MaintenanceManager, type AdminMaintenanceEntry } from "./maintenance-manager";

export const dynamic = "force-dynamic";

export default async function AdminMaintenancePage() {
  const { data: session } = await auth.getSession();
  const user = await syncFleetUser(session!.user);
  const canManage = ADMIN_MANAGER_ROLES.includes(user.role);

  const scopeParams: unknown[] = [];
  let scopeSql = "";
  if (user.role === "department_head") {
    scopeParams.push(user.department_id ?? "00000000-0000-0000-0000-000000000000");
    scopeSql = "AND m.department_id_snapshot = $1";
  }

  const [entriesRes, vehiclesRes] = await Promise.all([
    query<AdminMaintenanceEntry>(
      `SELECT
         m.id,
         v.registration_number AS vehicle_registration,
         u.full_name AS reported_by_name,
         d.name AS department_name,
         m.work_type,
         m.description,
         m.parts_replaced,
         m.workshop_name,
         m.cost::text,
         m.odometer_km::text,
         m.receipt_photo_key,
         m.next_service_due_date_set::text,
         m.next_service_due_km_set::text,
         m.approval_status,
         m.review_note,
         m.client_occurred_at::text
       FROM public.maintenance_entries m
       JOIN public.vehicles v ON v.id = m.vehicle_id
       JOIN public.departments d ON d.id = m.department_id_snapshot
       LEFT JOIN public.users u ON u.id = m.reported_by_driver_id
       WHERE m.archived_at IS NULL ${scopeSql}
       ORDER BY (m.approval_status = 'submitted') DESC, m.client_occurred_at DESC
       LIMIT 100`,
      scopeParams
    ),
    query<{ id: string; registration_number: string; make: string; model: string }>(
      `SELECT id, registration_number, make, model FROM public.vehicles WHERE archived_at IS NULL ORDER BY registration_number ASC`
    ),
  ]);

  return <MaintenanceManager initialEntries={entriesRes.rows} vehicles={vehiclesRes.rows} canManage={canManage} />;
}
