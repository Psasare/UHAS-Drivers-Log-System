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
  title: string;
  cardSubtitle: string;
  formSubtitle: string;
  placeholderEmail: string;
  buttonLabel: string;
}

const PORTALS: PortalDefinition[] = [
  {
    id: "driver",
    title: "Driver",
    cardSubtitle: "Daily shifts, runs, fuel & car expenses",
    formSubtitle: "Sign in to log your daily shift check-in, official duties, fuel, and vehicle expenses.",
    placeholderEmail: "driver@uhas.edu.gh",
    buttonLabel: "Sign in as Driver",
  },
  {
    id: "oversight",
    title: "Fleet & Department",
    cardSubtitle: "Manage vehicles, approvals & reports",
    formSubtitle: "For Fleet Officers, Department Heads, and Management / Auditors overseeing UHAS vehicles.",
    placeholderEmail: "officer@uhas.edu.gh",
    buttonLabel: "Sign in to Fleet & Department",
  },
  {
    id: "it_admin",
    title: "IT Admin",
    cardSubtitle: "User accounts, campus points & setup",
    formSubtitle: "For UHAS IT Admins managing accounts, departments, campus points, and system configuration.",
    placeholderEmail: "admin@uhas.edu.gh",
    buttonLabel: "Sign in as IT Admin",
  },
];

function PortalIcon({ id }: { id: PortalId }) {
  if (id === "driver") {
    return (
      <svg
        width="24"
        height="24"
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
        width="24"
        height="24"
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
      width="24"
      height="24"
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
          `This account is assigned as ${formatRoleLabel(userRole)}. Select your assigned role portal to sign in.`
        );
        return;
      }

      if (activePortal.id === "oversight" && !ADMIN_PORTAL_ROLES.has(userRole)) {
        await authClient.signOut().catch(() => {});
        setError("This account is assigned as a Driver. Select the Driver portal to sign in.");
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
          <p className="portal-univ-sub">
            {activePortal ? `${activePortal.title} portal sign in` : "Select your portal access level"}
          </p>
        </div>

        {!activePortal ? (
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

            <p className="muted portal-foot-note">
              Accounts are assigned by a UHAS IT Admin or Fleet Officer.{" "}
              <Link href="/" style={{ fontWeight: 600 }}>
                Back to home
              </Link>
            </p>
          </div>
        ) : (
          <div className="portal-form-stage">
            <div className="portal-form-card">
              <button
                type="button"
                className="portal-back-btn"
                onClick={() => {
                  setSelectedPortal(null);
                  setError(null);
                  setPassword("");
                }}
              >
                &larr; Select another portal
              </button>

              <div className="portal-form-header">
                <span className="portal-icon-circle portal-icon-circle-sm">
                  <PortalIcon id={activePortal.id} />
                </span>
                <h2>{activePortal.title}</h2>
                <p className="muted">{activePortal.formSubtitle}</p>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="field">
                  <label htmlFor="email">Email address</label>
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
                <div className="field">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <label htmlFor="password">Password</label>
                    <Link href="/auth/reset-password" style={{ fontSize: "0.8rem", fontWeight: 600 }}>
                      Reset password
                    </Link>
                  </div>
                  <input
                    id="password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                {error && (
                  <p className="error" role="alert">
                    {error}
                  </p>
                )}

                <button className="btn btn-lg" type="submit" disabled={pending}>
                  {pending ? "Signing in..." : activePortal.buttonLabel}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
