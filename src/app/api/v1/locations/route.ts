import { NextResponse } from "next/server";
import { query, withTransaction } from "@/lib/db";
import { recordAuditLog } from "@/lib/audit";
import {
  ADMIN_MANAGER_ROLES,
  isPgUniqueViolation,
  requireAuthUser,
  requireRole,
} from "@/lib/auth/rbac";
import { nonEmptyString, optionalNumber } from "@/lib/validation";

export const dynamic = "force-dynamic";

const CATEGORIES = new Set([
  "campus",
  "academic_block",
  "admin",
  "hospital",
  "workshop",
  "fuel_station",
  "other",
]);

export async function GET() {
  const authResult = await requireAuthUser();
  if (!authResult.ok) return authResult.response;

  const { rows } = await query(
    `SELECT id, name, category, latitude, longitude, radius_meters, is_active, created_at, updated_at
     FROM public.uhas_locations
     WHERE archived_at IS NULL
     ORDER BY is_active DESC, name ASC`
  );

  return NextResponse.json({ locations: rows });
}

export async function POST(request: Request) {
  const authResult = await requireRole(ADMIN_MANAGER_ROLES);
  if (!authResult.ok) return authResult.response;

  const body = await request.json().catch(() => null);
  const name = nonEmptyString(body?.name);
  const category = nonEmptyString(body?.category) ?? "campus";
  const latitude = optionalNumber(body?.latitude);
  const longitude = optionalNumber(body?.longitude);
  const radiusMeters = optionalNumber(body?.radius_meters) ?? 150;
  const isActive = body?.is_active !== false;

  if (
    !name ||
    !CATEGORIES.has(category) ||
    latitude === null ||
    longitude === null ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180 ||
    radiusMeters <= 0
  ) {
    return NextResponse.json(
      { error: "Valid name, category, latitude (-90..90), longitude (-180..180), and positive radius_meters are required." },
      { status: 400 }
    );
  }

  try {
    const created = await withTransaction(async (client) => {
      const { rows } = await client.query(
        `INSERT INTO public.uhas_locations (name, category, latitude, longitude, radius_meters, is_active)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, name, category, latitude, longitude, radius_meters, is_active, created_at, updated_at`,
        [name, category, latitude, longitude, Math.round(radiusMeters), isActive]
      );
      await recordAuditLog(
        {
          actorId: authResult.user.id,
          actorRole: authResult.user.role,
          action: "CREATE",
          entityType: "uhas_location",
          entityId: rows[0].id,
          afterData: rows[0],
          request,
        },
        client
      );
      return rows[0];
    });

    return NextResponse.json({ location: created }, { status: 201 });
  } catch (err) {
    if (isPgUniqueViolation(err)) {
      return NextResponse.json({ error: "A location with that name already exists." }, { status: 409 });
    }
    throw err;
  }
}
