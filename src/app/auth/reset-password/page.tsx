"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";
import { AuthShell } from "@/components/auth-shell";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setPending(true);

    try {
      const result = await authClient.requestPasswordReset({
        email,
        redirectTo: `${window.location.origin}/auth/sign-in`,
      });
      if (result.error) {
        setError(result.error.message || "Could not send password reset request.");
        return;
      }
      setMessage("If that email is registered, a password reset link has been sent.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send password reset request.");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthShell title="Reset password" subtitle="We will send a secure recovery link to your email.">
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            placeholder="name@uhas.edu.gh"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {message && (
          <p style={{ color: "var(--accent-primary)", fontSize: "0.88rem", fontWeight: 600 }}>{message}</p>
        )}

        <button className="btn btn-lg" type="submit" disabled={pending}>
          {pending ? "Sending link..." : "Send reset link"}
        </button>
      </form>

      <p className="muted" style={{ marginTop: 18, marginBottom: 0, textAlign: "center" }}>
        Remembered it? <Link href="/auth/sign-in" style={{ fontWeight: 600 }}>Back to sign in</Link>
      </p>
    </AuthShell>
  );
}
