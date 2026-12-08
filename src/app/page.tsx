import Link from "next/link";
import { auth } from "@/lib/auth/server";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ data: session }, dbStatus] = await Promise.all([
    auth.getSession(),
    query<{ departments_count: string; locations_count: string }>(
      `SELECT
         (SELECT COUNT(*)::text FROM public.departments WHERE archived_at IS NULL) AS departments_count,
         (SELECT COUNT(*)::text FROM public.uhas_locations WHERE is_active = TRUE AND archived_at IS NULL) AS locations_count`
    ),
  ]);

  const counts = dbStatus.rows[0];

  return (
    <main className="container">
      <div className="card">
        <p className="muted" style={{ margin: "0 0 6px" }}>
          University of Health and Allied Sciences (UHAS), Ho
        </p>
        <h1 style={{ margin: "0 0 10px" }}>
          Fleet, Fuel &amp; Driver Activity Tracking System
        </h1>
        <p className="muted" style={{ margin: "0 0 18px" }}>
          Connected to Neon Lakebase Postgres and Neon Auth.
        </p>

        <div className="row">
          {session?.user ? (
            <Link className="btn" href="/dashboard">
              Open Dashboard ({session.user.email})
            </Link>
          ) : (
            <>
              <Link className="btn" href="/auth/sign-in">
                Sign In
              </Link>
              <Link className="btn btn-secondary" href="/auth/sign-up">
                Create Account
              </Link>
              <Link className="btn btn-secondary" href="/auth/reset-password">
                Reset Password
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="grid">
        <div className="card">
          <div className="muted">Active Departments</div>
          <div className="stat-value">{counts?.departments_count ?? "0"}</div>
        </div>
        <div className="card">
          <div className="muted">Named UHAS Locations</div>
          <div className="stat-value">{counts?.locations_count ?? "0"}</div>
        </div>
        <div className="card">
          <div className="muted">Session Status</div>
          <div className="stat-value" style={{ fontSize: "1.1rem", paddingTop: 6 }}>
            {session?.user ? "Authenticated" : "Signed out"}
          </div>
        </div>
      </div>
    </main>
  );
}
