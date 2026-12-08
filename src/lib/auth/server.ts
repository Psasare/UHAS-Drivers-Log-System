import { createNeonAuth } from "@neon/auth/next/server";
import { getAuthCookieSecret, getNeonEnv } from "@/lib/env";

const env = getNeonEnv();

export const auth = createNeonAuth({
  baseUrl: env.auth.baseUrl,
  cookies: {
    secret: getAuthCookieSecret(),
  },
});
