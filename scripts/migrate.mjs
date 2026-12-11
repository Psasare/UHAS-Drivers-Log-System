import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";

async function runMigration() {
  const rawConnectionString = process.env.DATABASE_URL_UNPOOLED;
  if (!rawConnectionString) {
    throw new Error("DATABASE_URL_UNPOOLED is required to run migrations.");
  }
  const parsedUrl = new URL(rawConnectionString);
  if (["require", "prefer", "verify-ca"].includes(parsedUrl.searchParams.get("sslmode"))) {
    parsedUrl.searchParams.set("sslmode", "verify-full");
  }
  const connectionString = parsedUrl.toString();

  const schemaPath = path.resolve(process.cwd(), "db", "schema.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf8");

  // Direct (unpooled) connection is required for DDL/migrations per Neon best practices.
  const pool = new Pool({ connectionString });
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    await client.query(schemaSql);

    await client.query(
      `INSERT INTO departments (name, org_type, code)
       VALUES
         ('Transport & Fleet Unit', 'unit', 'UHAS-TRANS'),
         ('IT Directorate', 'directorate', 'UHAS-IT'),
         ('School of Medicine', 'department', 'UHAS-SOM')
       ON CONFLICT (code) DO NOTHING;`
    );

    await client.query(
      `INSERT INTO uhas_locations (name, category, latitude, longitude, radius_meters)
       VALUES
         ('Phase 1 Main Campus', 'campus', 6.6009, 0.4832, 300),
         ('Phase 2 Sonam Block', 'academic_block', 6.6124, 0.4918, 250),
         ('Ho Teaching Hospital', 'hospital', 6.6054, 0.4667, 250)
       ON CONFLICT (name) DO NOTHING;`
    );

    await client.query("COMMIT");

    const { rows } = await client.query(
      `SELECT table_schema, table_name
       FROM information_schema.tables
       WHERE table_schema IN ('public', 'neon_auth')
       ORDER BY table_schema, table_name;`
    );
    console.log("Migration complete. Tables:", rows.map((r) => `${r.table_schema}.${r.table_name}`).join(", "));
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

runMigration().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
