import { query } from "@/lib/db";
import { getNeonEnv } from "@/lib/env";
import { DomainError } from "@/lib/driver-logic";

export async function provisionNeonAuthUser(params: {
  name: string;
  email: string;
  password: string;
  origin: string;
}): Promise<{ authUserId: string }> {
  const { auth } = getNeonEnv();
  const baseUrl = auth.baseUrl.replace(/\/$/, "");

  const res = await fetch(`${baseUrl}/sign-up/email`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: params.origin,
    },
    body: JSON.stringify({
      name: params.name,
      email: params.email,
      password: params.password,
    }),
    cache: "no-store",
  });

  const text = await res.text();
  let data: { user?: { id?: string }; message?: string; error?: string; code?: string } | null = null;
  try {
    data = JSON.parse(text);
  } catch {
    data = null;
  }

  if (!res.ok) {
    const rawMsg = data?.message || data?.error || `Auth provisioning failed (${res.status}).`;
    const isDuplicate =
      res.status === 409 ||
      res.status === 422 ||
      rawMsg.toLowerCase().includes("already") ||
      rawMsg.toLowerCase().includes("exists");
    throw new DomainError(
      isDuplicate ? "An authentication account with that email already exists." : rawMsg,
      isDuplicate ? 409 : 400
    );
  }

  const authUserId = data?.user?.id;
  if (!authUserId) {
    throw new DomainError("Neon Auth did not return a user ID after creating the account.", 502);
  }

  return { authUserId };
}

export async function rollbackNeonAuthUser(authUserId: string): Promise<void> {
  try {
    await query(`DELETE FROM neon_auth.session WHERE "userId" = $1`, [authUserId]);
    await query(`DELETE FROM neon_auth.account WHERE "userId" = $1`, [authUserId]);
    await query(`DELETE FROM neon_auth."user" WHERE id = $1`, [authUserId]);
  } catch {
    // Best-effort cleanup if DB transaction fails after Neon Auth creation
  }
}

export async function revokeNeonAuthSessions(authUserId: string): Promise<void> {
  try {
    await query(`DELETE FROM neon_auth.session WHERE "userId" = $1`, [authUserId]);
  } catch {
    // Non-fatal if user has no active Neon Auth sessions
  }
}
