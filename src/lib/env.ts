import { parseEnv } from "@neon/env";
import neonConfig from "../../neon";

export function getNeonEnv() {
  return parseEnv(neonConfig, [
    "DATABASE_URL",
    "DATABASE_URL_UNPOOLED",
    "NEON_AUTH_BASE_URL",
    "NEON_AUTH_JWKS_URL",
  ] as const);
}

export function getAuthCookieSecret(): string {
  const secret = process.env.NEON_AUTH_COOKIE_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("NEON_AUTH_COOKIE_SECRET must be set and at least 32 characters long.");
  }
  return secret;
}
