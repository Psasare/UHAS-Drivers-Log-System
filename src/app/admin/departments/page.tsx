import { auth } from "@/lib/auth/server";
import { ADMIN_MANAGER_ROLES } from "@/lib/auth/rbac";
import { query, syncFleetUser } from "@/lib/db";
import { DepartmentsManager, type DepartmentItem } from "./departments-manager";

export const dynamic = "force-dynamic";

export default async function AdminDepartmentsPage() {
  const { data: session } = await auth.getSession();
  const user = await syncFleetUser(session!.user);
  const canManage = ADMIN_MANAGER_ROLES.includes(user.role);

  const { rows } = await query<DepartmentItem>(
    `SELECT id, name, org_type, code
     FROM public.departments
     WHERE archived_at IS NULL
     ORDER BY org_type ASC, name ASC`
  );

  return <DepartmentsManager initialDepartments={rows} canManage={canManage} />;
}
