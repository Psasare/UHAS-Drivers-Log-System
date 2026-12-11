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
        subtitle="Vehicle & Driver Activity Log"
        rightSlot={
          session?.user ? (
            <>
              <Link className="btn btn-secondary" href="/driver">
                Driver logbook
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

          <h1 className="hero-title">Daily activity and expense logs for UHAS drivers.</h1>
          <p className="hero-lead">
            Record every shift, vehicle condition check, official duty, fuel purchase, and day-to-day car expense on
            assigned university vehicles—from washing, tolls, and tyre repairs to workshop servicing and monthly
            department summaries.
          </p>

          <div className="row">
            {session?.user ? (
              <>
                <Link className="btn btn-hero-gold" href="/driver">
                  Open driver logbook
                </Link>
                <Link className="btn btn-hero-ghost" href="/driver/expenses">
                  Log vehicle expense
                </Link>
                <Link className="btn btn-hero-ghost" href="/dashboard">
                  Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link className="btn btn-hero-gold" href="/auth/sign-in">
                  Sign in
                </Link>
                <Link className="btn btn-hero-ghost" href="/auth/sign-up">
                  Create account
                </Link>
              </>
            )}
          </div>

          <div className="hero-telemetry">
            <div>
              <div className="telemetry-label">Departments and units</div>
              <div className="telemetry-value">{counts?.departments_count ?? "0"}</div>
            </div>
            <div>
              <div className="telemetry-label">Campus &amp; duty points</div>
              <div className="telemetry-value">{counts?.locations_count ?? "0"}</div>
            </div>
            <div>
              <div className="telemetry-label">Assigned vehicles</div>
              <div className="telemetry-value">{counts?.vehicles_count ?? "0"}</div>
            </div>
            <div>
              <div className="telemetry-label">Account status</div>
              <div className="telemetry-value" style={{ fontSize: "1.15rem", paddingTop: 6 }}>
                {session?.user ? "Signed in" : "Not signed in"}
              </div>
            </div>
          </div>
        </section>

        <section className="feature-band" aria-label="System workflows">
          <div className="feature-panel">
            <h2 className="section-title">What UHAS drivers record each day</h2>
            <p className="muted" style={{ margin: 0 }}>
              Drivers log their full working day directly from their phone—replacing paper logbooks and scattered
              receipts across departments, directorates, and institutes.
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
                  <strong>Opening check-in and vehicle inspection</strong>
                  <div className="muted">
                    Log opening and closing odometer readings plus a quick tyre, brake, light, fluid, and body check
                    that notifies the Transport Officer when faults appear.
                  </div>
                </div>
              </li>
              <li>
                <span className="feature-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M5 7h14M5 12h14M5 17h9" strokeLinecap="round" />
                  </svg>
                </span>
                <div>
                  <strong>Daily duties, errands, and official runs</strong>
                  <div className="muted">
                    Record staff transport, clinical outreach, deliveries, passengers carried, start and end places, and
                    activity notes—even without mobile signal.
                  </div>
                </div>
              </li>
              <li>
                <span className="feature-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="M3 10h18" />
                  </svg>
                </span>
                <div>
                  <strong>All daily expenses on the assigned vehicle</strong>
                  <div className="muted">
                    Capture fuel purchases, washing, tolls, parking, tyre repairs, lubricants, spare parts, and workshop
                    bills with compressed receipt photos.
                  </div>
                </div>
              </li>
            </ul>
          </div>

          <div className="feature-panel">
            <h2 className="section-title">What Transport, Finance, and Heads of Department get</h2>
            <p className="muted" style={{ margin: 0 }}>
              Every driver log, vehicle expense, and repair record is verified, archived with its department, and ready
              for university reporting.
            </p>
            <ul className="feature-list">
              <li>
                <span className="feature-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M12 3v18M5 8h14M5 16h14" strokeLinecap="round" />
                  </svg>
                </span>
                <div>
                  <strong>Expense approvals and cost history per vehicle</strong>
                  <div className="muted">
                    Approve, reject, or request corrections on driver-submitted fuel, repair, and daily expense entries
                    with full receipt visibility.
                  </div>
                </div>
              </li>
              <li>
                <span className="feature-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M12 3l8 4v6c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V7l8-4z" />
                  </svg>
                </span>
                <div>
                  <strong>Service schedules, license expiry, and audit trail</strong>
                  <div className="muted">
                    Track upcoming vehicle servicing, driver license and insurance renewals, unusual claims, and an
                    immutable history of every change.
                  </div>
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
                  <strong>Department-scoped Excel and PDF reports</strong>
                  <div className="muted">
                    Department Heads view only their own unit&apos;s vehicles and expenses; Management and Internal
                    Audit export university-wide summaries in one click.
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </section>
      </main>
    </>
  );
}
