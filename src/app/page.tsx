import Link from "next/link";
import { auth } from "@/lib/auth/server";
import { query } from "@/lib/db";
import { BrandHeader } from "@/components/uhas-brand";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ data: session }, dbStatus] = await Promise.all([
    auth.getSession(),
    query<{ departments_count: string; locations_count: string; vehicles_count: string }>(
      `SELECT
         (SELECT COUNT(*)::text FROM public.departments WHERE archived_at IS NULL) AS departments_count,
         (SELECT COUNT(*)::text FROM public.uhas_locations WHERE is_active = TRUE AND archived_at IS NULL) AS locations_count,
         (SELECT COUNT(*)::text FROM public.vehicles WHERE archived_at IS NULL) AS vehicles_count`
    ),
  ]);

  const counts = dbStatus.rows[0];

  return (
    <>
      <BrandHeader
        rightSlot={
          session?.user ? (
            <>
              <Link className="btn btn-secondary" href="/driver">
                Driver console
              </Link>
              <Link className="btn" href="/dashboard">
                Open dashboard
              </Link>
            </>
          ) : (
            <>
              <Link className="btn btn-secondary" href="/auth/sign-in">
                Sign in
              </Link>
              <Link className="btn" href="/auth/sign-up">
                Create account
              </Link>
            </>
          )
        }
      />

      <main className="container">
        <section className="hero-stage">
          <div className="hero-badge">
            <span className="hero-dot" aria-hidden="true" />
            University of Health and Allied Sciences, Ho
          </div>

          <h1 className="hero-title">Fleet clarity from campus gate to monthly audit.</h1>
          <p className="hero-lead">
            One quiet, offline-ready workspace for UHAS drivers to log daily check-ins, GPS checkpoints, and fuel
            receipts, and for Transport Officers and Management to verify efficiency and export reports in seconds.
          </p>

          <div className="row">
            {session?.user ? (
              <>
                <Link className="btn btn-hero-gold" href="/dashboard">
                  Open dashboard
                </Link>
                <Link className="btn btn-hero-ghost" href="/driver">
                  Start driver shift
                </Link>
              </>
            ) : (
              <>
                <Link className="btn btn-hero-gold" href="/auth/sign-in">
                  Sign in to workspace
                </Link>
                <Link className="btn btn-hero-ghost" href="/auth/sign-up">
                  Create account
                </Link>
              </>
            )}
          </div>

          <div className="hero-telemetry">
            <div>
              <div className="telemetry-label">Active departments</div>
              <div className="telemetry-value">{counts?.departments_count ?? "0"}</div>
            </div>
            <div>
              <div className="telemetry-label">Named campus locations</div>
              <div className="telemetry-value">{counts?.locations_count ?? "0"}</div>
            </div>
            <div>
              <div className="telemetry-label">Registered vehicles</div>
              <div className="telemetry-value">{counts?.vehicles_count ?? "0"}</div>
            </div>
            <div>
              <div className="telemetry-label">Session status</div>
              <div className="telemetry-value" style={{ fontSize: "1.15rem", paddingTop: 6 }}>
                {session?.user ? "Signed in" : "Ready"}
              </div>
            </div>
          </div>
        </section>

        <section className="feature-band" aria-label="System capabilities">
          <div className="feature-panel">
            <h2 className="section-title">Designed for drivers on the road</h2>
            <p className="muted" style={{ margin: 0 }}>
              Large tactile controls that work without mobile signal between Phase 1, Phase 2, and Ho Teaching Hospital,
              then sync cleanly once coverage returns.
            </p>
            <ul className="feature-list">
              <li>
                <span className="feature-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="12" cy="12" r="9" />
                  </svg>
                </span>
                <div>
                  <strong>30-second pre-trip check</strong>
                  <div className="muted">Flagging a vehicle issue immediately alerts the Fleet Officer.</div>
                </div>
              </li>
              <li>
                <span className="feature-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
                    <circle cx="12" cy="9.5" r="2.5" />
                  </svg>
                </span>
                <div>
                  <strong>Checkpoint GPS plus odometer truth</strong>
                  <div className="muted">Matches named UHAS locations without draining phone battery all day.</div>
                </div>
              </li>
              <li>
                <span className="feature-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M4 17l6-6 4 4 6-8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <div>
                  <strong>Offline queue with zero duplicates</strong>
                  <div className="muted">Entries save to device storage and sync in chronological order.</div>
                </div>
              </li>
            </ul>
          </div>

          <div className="feature-panel">
            <h2 className="section-title">Built for transport oversight and audit</h2>
            <p className="muted" style={{ margin: 0 }}>
              Strict department scoping, immutable audit history, and automatic anomaly review flags keep university
              fuel and maintenance costs transparent.
            </p>
            <ul className="feature-list">
              <li>
                <span className="feature-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M12 3v18M5 8h14M5 16h14" strokeLinecap="round" />
                  </svg>
                </span>
                <div>
                  <strong>Full-tank km/L verification</strong>
                  <div className="muted">Sums partial fills between full tanks and flags tank or odometer mismatches.</div>
                </div>
              </li>
              <li>
                <span className="feature-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M12 3l8 4v6c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V7l8-4z" />
                  </svg>
                </span>
                <div>
                  <strong>Private receipt storage and audit log</strong>
                  <div className="muted">Role-gated photo endpoints with append-only database audit records.</div>
                </div>
              </li>
              <li>
                <span className="feature-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M7 3h7l5 5v13H7V3z" />
                    <path d="M14 3v5h5" />
                  </svg>
                </span>
                <div>
                  <strong>Instant Excel and PDF reporting</strong>
                  <div className="muted">Export department, vehicle, and driver summaries in one click.</div>
                </div>
              </li>
            </ul>
          </div>
        </section>
      </main>
    </>
  );
}
