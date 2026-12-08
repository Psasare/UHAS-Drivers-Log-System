import { auth } from "@/lib/auth/server";
import { ADMIN_MANAGER_ROLES } from "@/lib/auth/rbac";
import { query, syncFleetUser } from "@/lib/db";
import { FuelReviewManager, type AdminFuelEntry } from "./fuel-review-manager";

export const dynamic = "force-dynamic";

export default async function AdminFuelPage() {
  const { data: session } = await auth.getSession();
  const user = await syncFleetUser(session!.user);
  const canManage = ADMIN_MANAGER_ROLES.includes(user.role);

  const scopeParams: unknown[] = [];
  let scopeSql = "";
  if (user.role === "department_head") {
    scopeParams.push(user.department_id ?? "00000000-0000-0000-0000-000000000000");
    scopeSql = "AND f.department_id_snapshot = $1";
  }

  const { rows } = await query<AdminFuelEntry>(
    `SELECT
       f.id,
       u.full_name AS driver_name,
       v.registration_number AS vehicle_registration,
       d.name AS department_name,
       f.original_quantity::text,
       f.original_unit,
       f.litres_normalized::text,
       f.cost_per_litre::text,
       f.total_cost::text,
       f.is_full_tank,
       f.fuel_station,
       f.receipt_or_coupon_no,
       f.odometer_km::text,
       f.receipt_photo_key,
       f.approval_status,
       f.review_note,
       f.computed_km_per_litre::text,
       f.client_occurred_at::text
     FROM public.fuel_entries f
     JOIN public.users u ON u.id = f.driver_id
     JOIN public.vehicles v ON v.id = f.vehicle_id
     JOIN public.departments d ON d.id = f.department_id_snapshot
     WHERE f.archived_at IS NULL ${scopeSql}
     ORDER BY (f.approval_status = 'submitted') DESC, f.client_occurred_at DESC
     LIMIT 100`,
    scopeParams
  );

  return <FuelReviewManager initialEntries={rows} canManage={canManage} />;
}
