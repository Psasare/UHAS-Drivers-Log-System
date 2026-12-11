import { Pool } from "pg";

async function main() {
  const job = process.argv[2];
  if (job !== "daily-alerts" && job !== "retention-cleanup") {
    console.error("Usage: node --env-file=.env.local scripts/run-jobs.mjs <daily-alerts|retention-cleanup>");
    process.exit(1);
  }

  const rawConnectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!rawConnectionString) throw new Error("DATABASE_URL is required.");
  const parsedUrl = new URL(rawConnectionString);
  if (["require", "prefer", "verify-ca"].includes(parsedUrl.searchParams.get("sslmode"))) {
    parsedUrl.searchParams.set("sslmode", "verify-full");
  }
  const connectionString = parsedUrl.toString();

  const pool = new Pool({ connectionString });
  try {
    if (job === "retention-cleanup") {
      const months = Number(process.env.RETENTION_MONTHS || "12");
      const res = await pool.query(
        `DELETE FROM public.trip_breadcrumbs WHERE recorded_at < NOW() - make_interval(months => $1)`,
        [months]
      );
      console.log(`Retention cleanup complete: deleted ${res.rowCount ?? 0} breadcrumbs older than ${months} months.`);
    } else {
      const baseUrl = process.env.APP_BASE_URL || "http://127.0.0.1:3000";
      const secret = process.env.CRON_SECRET;
      if (!secret) {
        console.log("Set CRON_SECRET and APP_BASE_URL to invoke /api/v1/jobs/daily-alerts over HTTP, or run via Admin Alerts UI.");
        process.exit(0);
      }
      const res = await fetch(`${baseUrl}/api/v1/jobs/daily-alerts`, {
        method: "POST",
        headers: { "X-Cron-Secret": secret },
      });
      console.log("Daily alerts HTTP status:", res.status, await res.text());
    }
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Job runner failed:", err);
  process.exit(1);
});
