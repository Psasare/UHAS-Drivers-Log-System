"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth/client";
import { AuthShell } from "@/components/auth-shell";
import { ADMIN_PORTAL_ROLES } from "@/lib/auth/roles";

type SignInMode = "driver" | "admin";

export function SignInPortal() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedRole = searchParams.get("role");

  const [mode, setMode] = useState<SignInMode>(requestedRole === "admin" ? "admin" : "driver");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (requestedRole === "admin" || requestedRole === "driver") {
      setMode(requestedRole);
    }
  }, [requestedRole]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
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

      if (mode === "admin" && !ADMIN_PORTAL_ROLES.has(userRole)) {
        await authClient.signOut().catch(() => {});
        setError("This account is assigned as a Driver. Switch to the Driver tab to sign in.");
        return;
      }

      const destination =
        mode === "admin"
          ? userRole === "it_admin"
            ? "/admin/users"
            : "/admin/vehicles"
          : "/driver";

      router.push(destination);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setPending(false);
    }
  }

  const isDriver = mode === "driver";

  return (
    <AuthShell
      title={isDriver ? "Driver sign in" : "Admin sign in"}
      subtitle={
        isDriver
          ? "Log daily shifts, official runs, fuel purchases, and vehicle expenses."
          : "Manage UHAS fleet vehicles, campus points, user accounts, and reports."
      }
    >
      <div className="role-switch" role="tablist" aria-label="Choose sign in portal">
        <button
          type="button"
          role="tab"
          aria-selected={isDriver}
          className={`role-switch-btn ${isDriver ? "role-switch-btn-active" : ""}`}
          onClick={() => {
            setMode("driver");
            setError(null);
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <circle cx="12" cy="12" r="2.2" />
            <path d="M5.5 10h13M12 14.2V21" />
          </svg>
          <span>Driver</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={!isDriver}
          className={`role-switch-btn ${!isDriver ? "role-switch-btn-active" : ""}`}
          onClick={() => {
            setMode("admin");
            setError(null);
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 3l8 4v5c0 5-3.4 7.7-8 9-4.6-1.3-8-4-8-9V7l8-4z" />
            <path d="M9.5 12l1.8 1.8 3.5-3.6" />
          </svg>
          <span>Admin</span>
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            placeholder={isDriver ? "driver@uhas.edu.gh" : "admin@uhas.edu.gh"}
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
          {pending ? "Signing in..." : isDriver ? "Sign in as Driver" : "Sign in as Admin"}
        </button>
      </form>

      <p className="muted" style={{ marginTop: 18, marginBottom: 0, textAlign: "center" }}>
        Accounts are assigned by a UHAS IT Admin or Fleet Officer. Contact administration if you need access.
      </p>
    </AuthShell>
  );
}
