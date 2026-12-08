import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { ADMIN_VIEW_ROLES } from "@/lib/auth/rbac";
import { syncFleetUser } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    redirect("/auth/sign-in");
  }

  const user = await syncFleetUser(session.user);
  if (!ADMIN_VIEW_ROLES.includes(user.role)) {
    return (
      <main className="container" style={{ maxWidth: 600 }}>
        <div className="card">
          <h1 style={{ marginTop: 0 }}>Access Restricted</h1>
          <p className="muted">
            Your account role (<code>{user.role}</code>) does not have Fleet Admin access.
          </p>
          <Link className="btn" href="/dashboard">
            Back to Dashboard
          </Link>
        </div>
      </main>
    );
  }

  const canAudit = ["fleet_officer", "it_admin", "management_auditor"].includes(user.role);

  return (
    <main className="container" style={{ maxWidth: 1060 }}>
      <div className="card">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <h1 style={{ margin: "0 0 4px", fontSize: "1.4rem" }}>UHAS Fleet Administration</h1>
            <p className="muted" style={{ margin: 0 }}>
              {user.full_name} &middot; Role: <code>{user.role}</code>
            </p>
          </div>
          <Link className="btn btn-secondary" href="/dashboard">
            Dashboard
          </Link>
        </div>

        <nav className="nav-links" aria-label="Fleet administration sections">
          <Link className="nav-pill" href="/admin/vehicles">
            Vehicles
          </Link>
          <Link className="nav-pill" href="/admin/drivers">
            Drivers
          </Link>
          <Link className="nav-pill" href="/admin/fuel">
            Fuel Approvals
          </Link>
          <Link className="nav-pill" href="/admin/maintenance">
            Maintenance
          </Link>
          <Link className="nav-pill" href="/admin/anomalies">
            Anomalies
          </Link>
          <Link className="nav-pill" href="/admin/alerts">
            Alerts
          </Link>
          <Link className="nav-pill" href="/admin/reports">
            Reports
          </Link>
          <Link className="nav-pill" href="/admin/locations">
            UHAS Locations
          </Link>
          <Link className="nav-pill" href="/admin/departments">
            Departments
          </Link>
          {canAudit && (
            <Link className="nav-pill" href="/admin/audit-logs">
              Audit Logs
            </Link>
          )}
        </nav>
      </div>

      {children}
    </main>
  );
}
