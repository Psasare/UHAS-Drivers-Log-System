import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getNeonEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const env = getNeonEnv();
    const { rows } = await query<{ db_time: string; db_name: string; departments_count: string; locations_count: string }>(
      `SELECT
         NOW()::text AS db_time,
         current_database() AS db_name,
         (SELECT COUNT(*)::text FROM public.departments WHERE archived_at IS NULL) AS departments_count,
         (SELECT COUNT(*)::text FROM public.uhas_locations WHERE is_active = TRUE AND archived_at IS NULL) AS locations_count`
    );

    return NextResponse.json({
      ok: true,
      branch: process.env.NEON_BRANCH ?? "production",
      database: rows[0],
      authConfigured: Boolean(env.auth.baseUrl && env.auth.jwksUrl),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Database health check failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
