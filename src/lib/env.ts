import { parseEnv } from "@neon/env";
import neonConfig from "../../neon";

export function getNeonEnv() {
  return parseEnv(neonConfig, {
    require: ["postgres.databaseUrl", "postgres.databaseUrlUnpooled", "auth.baseUrl", "auth.jwksUrl"],
  });
}

export function getAuthCookieSecret(): string {
  const secret = process.env.NEON_AUTH_COOKIE_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("NEON_AUTH_COOKIE_SECRET must be set and at least 32 characters long.");
  }
  return secret;
}
