import Link from "next/link";
import { UhasFleetLockup, UhasFullLogo } from "./uhas-brand";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="auth-shell">
      <aside className="auth-brand-panel">
        <div>
          <Link href="/" className="auth-logo-plate">
            <UhasFullLogo height={50} />
          </Link>

          <h2
            style={{
              marginTop: 52,
              marginBottom: 14,
              fontSize: "2.15rem",
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
              maxWidth: "15ch",
            }}
          >
            Every trip, litre, and service in one record.
          </h2>
          <p style={{ color: "rgba(238,248,241,0.78)", maxWidth: "40ch", margin: 0 }}>
            Built for UHAS drivers on the road and transport officers managing university vehicles across Phase 1, Phase
            2, and clinical outreach routes.
          </p>
        </div>

        <div
          style={{
            paddingTop: 20,
            borderTop: "1px solid rgba(255,255,255,0.14)",
            fontSize: "0.82rem",
            color: "rgba(238,248,241,0.7)",
          }}
        >
          Protected under Ghana Data Protection Act, 2012 (Act 843)
        </div>
      </aside>

      <main className="auth-form-panel">
        <div className="auth-form-top">
          <Link href="/" className="auth-mobile-logo">
            <UhasFullLogo height={44} className="uhas-logo-img uhas-logo-compact" />
          </Link>
          <div className="auth-topright-lockup">
            <UhasFleetLockup href="/" subtitle="Fleet & Driver Activity" />
          </div>
        </div>

        <div className="auth-card">
          <div style={{ marginBottom: 22 }}>
            <h1 style={{ margin: "0 0 6px", fontSize: "1.55rem", letterSpacing: "-0.03em" }}>{title}</h1>
            <p className="muted" style={{ margin: 0 }}>
              {subtitle}
            </p>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
