"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";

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
      setMessage("If that email exists, a password reset link has been sent.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send password reset request.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="container" style={{ maxWidth: 460 }}>
      <div className="card">
        <h1 style={{ marginTop: 0 }}>Reset Password</h1>
        <p className="muted">Request a password reset email via Neon Auth.</p>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {error && <p className="error" role="alert">{error}</p>}
          {message && <p style={{ color: "var(--primary)", fontSize: "0.9rem" }}>{message}</p>}

          <button className="btn" type="submit" disabled={pending}>
            {pending ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <p className="muted" style={{ marginTop: 16, marginBottom: 0 }}>
          <Link href="/auth/sign-in">Back to Sign In</Link>
        </p>
      </div>
    </main>
  );
}
