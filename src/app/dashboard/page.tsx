import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { query, syncFleetUser } from "@/lib/db";
import { SignOutButton } from "./sign-out-button";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    redirect("/auth/sign-in");
  }

  const fleetUser = await syncFleetUser(session.user);

  const [countsRes, locationsRes, departmentsRes] = await Promise.all([
    query<{
      vehicles: string;
      drivers: string;
      shifts: string;
      trips: string;
      fuel_entries: string;
    }>(
      `SELECT
         (SELECT COUNT(*)::text FROM public.vehicles WHERE archived_at IS NULL) AS vehicles,
         (SELECT COUNT(*)::text FROM public.users WHERE role = 'driver' AND archived_at IS NULL) AS drivers,
         (SELECT COUNT(*)::text FROM public.daily_shifts WHERE archived_at IS NULL) AS shifts,
         (SELECT COUNT(*)::text FROM public.trips WHERE archived_at IS NULL) AS trips,
         (SELECT COUNT(*)::text FROM public.fuel_entries WHERE archived_at IS NULL) AS fuel_entries`
    ),
    query<{ id: string; name: string; category: string }>(
      `SELECT id, name, category
       FROM public.uhas_locations
       WHERE is_active = TRUE AND archived_at IS NULL
       ORDER BY name ASC`
    ),
    query<{ id: string; name: string; org_type: string; code: string | null }>(
      `SELECT id, name, org_type, code
       FROM public.departments
       WHERE archived_at IS NULL
       ORDER BY name ASC`
    ),
  ]);

  const counts = countsRes.rows[0];

  return (
    <main className="container">
      <div className="card">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <h1 style={{ margin: "0 0 4px" }}>UHAS Fleet Dashboard</h1>
            <p className="muted" style={{ margin: 0 }}>
              Signed in as <strong>{fleetUser.full_name}</strong> ({session.user.email}) &middot; Role:{" "}
              <code>{fleetUser.role}</code>
            </p>
          </div>
          <div className="row">
            <Link className="btn" href="/driver">
              Driver Console
            </Link>
            {fleetUser.role !== "driver" && (
              <Link className="btn btn-secondary" href="/admin/vehicles">
                Fleet Admin
              </Link>
            )}
            <Link className="btn btn-secondary" href="/">
              Home
            </Link>
            <SignOutButton />
          </div>
        </div>
      </div>

      <div className="grid">
        <div className="card">
          <div className="muted">Vehicles</div>
          <div className="stat-value">{counts.vehicles}</div>
        </div>
        <div className="card">
          <div className="muted">Drivers</div>
          <div className="stat-value">{counts.drivers}</div>
        </div>
        <div className="card">
          <div className="muted">Daily Shifts</div>
          <div className="stat-value">{counts.shifts}</div>
        </div>
        <div className="card">
          <div className="muted">Trips</div>
          <div className="stat-value">{counts.trips}</div>
        </div>
        <div className="card">
          <div className="muted">Fuel Entries</div>
          <div className="stat-value">{counts.fuel_entries}</div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>UHAS Named Locations</h2>
        <ul>
          {locationsRes.rows.map((loc) => (
            <li key={loc.id}>
              <strong>{loc.name}</strong> <span className="muted">({loc.category})</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>UHAS Departments &amp; Units</h2>
        <ul>
          {departmentsRes.rows.map((dept) => (
            <li key={dept.id}>
              <strong>{dept.name}</strong>{" "}
              <span className="muted">
                ({dept.org_type}
                {dept.code ? ` · ${dept.code}` : ""})
              </span>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
