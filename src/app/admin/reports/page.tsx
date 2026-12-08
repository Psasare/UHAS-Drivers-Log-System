import { auth } from "@/lib/auth/server";
import { query, syncFleetUser } from "@/lib/db";
import { getScopedFleetReport } from "@/lib/reports";
import { ReportsViewer } from "./reports-viewer";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const { data: session } = await auth.getSession();
  const user = await syncFleetUser(session!.user);

  const [initialReport, deptsRes] = await Promise.all([
    getScopedFleetReport(user, {}),
    query<{ id: string; name: string }>(
      `SELECT id, name FROM public.departments WHERE archived_at IS NULL ORDER BY name ASC`
    ),
  ]);

  return (
    <ReportsViewer
      initialReport={initialReport}
      departments={deptsRes.rows}
      canPickDepartment={user.role !== "department_head"}
    />
  );
}
