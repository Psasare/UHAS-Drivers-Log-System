"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth/client";
import { ADMIN_PORTAL_ROLES, formatRoleLabel } from "@/lib/auth/roles";
import { PortalStyles } from "@/components/portal-styles";

type PortalId = "driver" | "oversight" | "it_admin";

interface PortalDefinition {
  id: PortalId;
  shortLabel: string;
  badgeLabel: string;
  title: string;
  cardSubtitle: string;
  panelTitle: string;
  panelSummary: string;
  capabilities: string[];
  placeholderEmail: string;
  buttonLabel: string;
}

const PORTALS: PortalDefinition[] = [
  {
    id: "driver",
    shortLabel: "Driver",
    badgeLabel: "Driver Portal",
    title: "Driver",
    cardSubtitle: "Daily shifts, runs, fuel & car expenses",
    panelTitle: "Driver sign in",
    panelSummary:
      "Record your daily working shift, vehicle checks, official duties, and day-to-day assigned car expenses from any phone or desktop.",
    capabilities: [
      "Opening & closing odometer check-in and vehicle inspection",
      "Official runs, passengers, notes, and Google Maps checkpoints",
      "Fuel, washing, tolls, tyres, and workshop bills with receipts",
    ],
    placeholderEmail: "driver@uhas.edu.gh",
    buttonLabel: "Sign in as Driver",
  },
  {
    id: "oversight",
    shortLabel: "Fleet & Dept",
    badgeLabel: "Fleet & Department Portal",
    title: "Fleet & Department",
    cardSubtitle: "Manage vehicles, approvals & reports",
    panelTitle: "Fleet & Department sign in",
    panelSummary:
      "For Fleet Officers, Heads of Department, and Management / Auditors monitoring university vehicle usage, receipts, and costs.",
    capabilities: [
      "Verify and approve driver fuel, repair, and daily expense claims",
      "Track active and completed trips on Google Maps",
      "Export department-scoped Excel and PDF management reports",
    ],
    placeholderEmail: "officer@uhas.edu.gh",
    buttonLabel: "Sign in to Fleet & Department",
  },
  {
    id: "it_admin",
    shortLabel: "IT Admin",
    badgeLabel: "IT Admin Portal",
    title: "IT Admin",
    cardSubtitle: "User accounts, campus points & setup",
    panelTitle: "IT Admin sign in",
    panelSummary:
      "Manage UHAS system access, assign accounts for drivers and officers, and maintain campus locations and organizational units.",
    capabilities: [
      "Provision and manage accounts for IT Admins, officers, and drivers",
      "Define UHAS departments, schools, directorates, and units",
      "Pin campus points on Google Maps and review the audit trail",
    ],
    placeholderEmail: "admin@uhas.edu.gh",
    buttonLabel: "Sign in as IT Admin",
  },
];

function PortalIcon({ id, size = 24 }: { id: PortalId; size?: number }) {
  if (id === "driver") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="2.2" />
        <path d="M5.5 10h13M12 14.2V21" />
      </svg>
    );
  }
  if (id === "oversight") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="9.5" cy="7.5" r="3.5" />
        <path d="M3.5 19.5a6 6 0 0 1 12 0" />
        <path d="M16 11.5l2 2 3.5-3.5" />
      </svg>
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

function parseQueryPortal(raw: string | null): PortalId | null {
  if (raw === "driver") return "driver";
  if (raw === "oversight" || raw === "fleet" || raw === "officer") return "oversight";
  if (raw === "it_admin" || raw === "admin") return "it_admin";
  return null;
}

export function SignInPortal() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialFromQuery = parseQueryPortal(searchParams.get("role"));

  const [selectedPortal, setSelectedPortal] = useState<PortalId | null>(initialFromQuery);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const parsed = parseQueryPortal(searchParams.get("role"));
    if (parsed) setSelectedPortal(parsed);
  }, [searchParams]);

  const activePortal = PORTALS.find((p) => p.id === selectedPortal) ?? null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activePortal) return;

    setError(null);
    setPending(true);

    try {
      const result = await authClient.signIn.email({ email, password });
      if (result.error) {
        setError(result.error.message || "Invalid email or password.");
        return;
      }

      const bootRes = await fetch("/api/v1/driver/bootstrap", { cache: "no-store" });
      if (!bootRes.ok) {
        const bootErr = await bootRes.json().catch(() => null);
        await authClient.signOut().catch(() => {});
        setError(bootErr?.error || "Account is disabled or unavailable.");
        return;
      }

      const bootData = await bootRes.json();
      const userRole: string = bootData?.driver?.role || "driver";

      if (activePortal.id === "it_admin" && userRole !== "it_admin") {
        await authClient.signOut().catch(() => {});
        setError(
          `This account is assigned as ${formatRoleLabel(userRole)}. Switch to your assigned portal above to sign in.`
        );
        return;
      }

      if (activePortal.id === "oversight" && !ADMIN_PORTAL_ROLES.has(userRole)) {
        await authClient.signOut().catch(() => {});
        setError("This account is assigned as a Driver. Switch to the Driver portal above to sign in.");
        return;
      }

      let destination = "/driver";
      if (activePortal.id === "it_admin") {
        destination = "/admin/users";
      } else if (activePortal.id === "oversight") {
        destination = userRole === "fleet_officer" || userRole === "it_admin" ? "/admin/vehicles" : "/admin/reports";
      }

      router.push(destination);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="portal-page">
      <PortalStyles />
      <div className="portal-orb-left" aria-hidden="true" />
      <div className="portal-orb-right" aria-hidden="true" />

      {!activePortal ? (
        <div className="portal-inner">
          <div className="portal-institution">
            <Link href="/" className="portal-crest-link" aria-label="Back to UHAS home">
              <img
                src="/images/uhas-crest.png"
                alt="University of Health and Allied Sciences Crest"
                width={86}
                height={86}
                className="portal-crest-img"
              />
            </Link>
            <h1 className="portal-univ-title">University of Health and Allied Sciences</h1>
            <p className="portal-univ-sub">Select your portal access level</p>
          </div>

          <div className="portal-chooser-stage">
            <div className="portal-card-grid" role="list" aria-label="Sign-in role portals">
              {PORTALS.map((portal) => (
                <button
                  key={portal.id}
                  type="button"
                  className="portal-role-card"
                  onClick={() => {
                    setSelectedPortal(portal.id);
                    setError(null);
                  }}
                >
                  <span className="portal-icon-circle">
                    <PortalIcon id={portal.id} />
                  </span>
                  <span className="portal-role-title">{portal.title}</span>
                  <span className="portal-role-desc">{portal.cardSubtitle}</span>
                </button>
              ))}
            </div>

            <p className="portal-foot-note">
              Accounts are assigned by a UHAS IT Admin or Fleet Officer.{" "}
              <Link href="/">Back to home</Link>
            </p>
          </div>
        </div>
      ) : (
        <div className="portal-signin-wrap">
          <div className="portal-topbar">
            <Link href="/" className="portal-topbar-brand">
              <img
                src="/images/uhas-crest.png"
                alt="UHAS Crest"
                width={40}
                height={40}
                className="portal-topbar-crest"
              />
              <div>
                <div className="portal-topbar-name">University of Health and Allied Sciences</div>
                <div className="portal-topbar-sub">Vehicle &amp; Driver Activity Log System</div>
              </div>
            </Link>

            <button
              type="button"
              className="portal-back-btn"
              onClick={() => {
                setSelectedPortal(null);
                setError(null);
                setPassword("");
              }}
            >
              &larr; All portals
            </button>
          </div>

          <div className="portal-split-card">
            <aside className="portal-split-aside">
              <div>
                <div className="portal-aside-top">
                  <span className="portal-aside-icon">
                    <PortalIcon id={activePortal.id} size={24} />
                  </span>
                  <span className="portal-aside-badge">{activePortal.badgeLabel}</span>
                </div>

                <h1 className="portal-aside-title">{activePortal.panelTitle}</h1>
                <p className="portal-aside-summary">{activePortal.panelSummary}</p>

                <ul className="portal-aside-list">
                  {activePortal.capabilities.map((item) => (
                    <li key={item}>
                      <span className="portal-check-dot" aria-hidden="true">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                          <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="portal-aside-footer">
                University of Health and Allied Sciences, Ho
              </div>
            </aside>

            <section className="portal-split-form">
              <div className="portal-role-tabs" role="tablist" aria-label="Switch sign-in role">
                {PORTALS.map((p) => {
                  const isActive = p.id === activePortal.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`portal-role-tab ${isActive ? "portal-role-tab-active" : ""}`}
                      onClick={() => {
                        setSelectedPortal(p.id);
                        setError(null);
                      }}
                    >
                      {p.shortLabel}
                    </button>
                  );
                })}
              </div>

              <div className="portal-form-intro">
                <h2>Sign in to your account</h2>
                <p>Enter your assigned UHAS email address and password to continue.</p>
              </div>

              <form onSubmit={handleSubmit} className="portal-auth-form">
                <div className="portal-field">
                  <label htmlFor="email">Email address</label>
                  <div className="portal-input-wrap">
                    <span className="portal-input-icon" aria-hidden="true">
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                        <rect x="3" y="5" width="18" height="14" rx="2.5" />
                        <path d="M3.5 7l8.5 6 8.5-6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    <input
                      id="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder={activePortal.placeholderEmail}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="portal-field">
                  <div className="portal-label-row">
                    <label htmlFor="password">Password</label>
                    <Link href="/auth/reset-password" className="portal-forgot-link">
                      Forgot password?
                    </Link>
                  </div>
                  <div className="portal-input-wrap">
                    <span className="portal-input-icon" aria-hidden="true">
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                        <rect x="5" y="11" width="14" height="10" rx="2.5" />
                        <path d="M8 11V7.5a4 4 0 0 1 8 0V11" strokeLinecap="round" />
                      </svg>
                    </span>
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      style={{ paddingRight: 64 }}
                    />
                    <button
                      type="button"
                      className="portal-toggle-pw"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="portal-error-box" role="alert">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 8v5M12 16.5h.01" strokeLinecap="round" />
                    </svg>
                    <span>{error}</span>
                  </div>
                )}

                <button className="portal-submit-btn" type="submit" disabled={pending}>
                  <span>{pending ? "Signing in..." : activePortal.buttonLabel}</span>
                  {!pending && (
                    <span className="portal-submit-arrow" aria-hidden="true">
                      &rarr;
                    </span>
                  )}
                </button>
              </form>

              <div className="portal-form-footer">
                Accounts are provisioned by a UHAS IT Admin or Fleet Officer. Contact administration if you need access.
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
