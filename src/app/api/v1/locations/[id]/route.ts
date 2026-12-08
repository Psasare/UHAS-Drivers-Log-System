import { NextResponse } from "next/server";
import { withTransaction } from "@/lib/db";
import { recordAuditLog } from "@/lib/audit";
import { ADMIN_MANAGER_ROLES, isPgUniqueViolation, requireRole } from "@/lib/auth/rbac";
import { isUuid, optionalNumber, optionalString } from "@/lib/validation";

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

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const authResult = await requireRole(ADMIN_MANAGER_ROLES);
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  if (!isUuid(id)) {
    return NextResponse.json({ error: "Invalid location id." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const name = optionalString(body?.name);
  const category = optionalString(body?.category);
  const latitude = optionalNumber(body?.latitude);
  const longitude = optionalNumber(body?.longitude);
  const radiusMeters = optionalNumber(body?.radius_meters);
  const isActive = typeof body?.is_active === "boolean" ? body.is_active : null;

  if (
    (category && !CATEGORIES.has(category)) ||
    (latitude !== null && (latitude < -90 || latitude > 90)) ||
    (longitude !== null && (longitude < -180 || longitude > 180)) ||
    (radiusMeters !== null && radiusMeters <= 0)
  ) {
    return NextResponse.json({ error: "Invalid location update fields." }, { status: 400 });
  }

  try {
    const updated = await withTransaction(async (client) => {
      const existing = await client.query(
        `SELECT id, name, category, latitude, longitude, radius_meters, is_active
         FROM public.uhas_locations
         WHERE id = $1 AND archived_at IS NULL`,
        [id]
      );
      if (!existing.rows[0]) return null;

      const { rows } = await client.query(
        `UPDATE public.uhas_locations
         SET name = COALESCE($2, name),
             category = COALESCE($3, category),
             latitude = COALESCE($4, latitude),
             longitude = COALESCE($5, longitude),
             radius_meters = COALESCE($6, radius_meters),
             is_active = COALESCE($7, is_active),
             updated_at = NOW()
         WHERE id = $1 AND archived_at IS NULL
         RETURNING id, name, category, latitude, longitude, radius_meters, is_active, created_at, updated_at`,
        [
          id,
          name,
          category,
          latitude,
          longitude,
          radiusMeters !== null ? Math.round(radiusMeters) : null,
          isActive,
        ]
      );

      await recordAuditLog(
        {
          actorId: authResult.user.id,
          actorRole: authResult.user.role,
          action: "UPDATE",
          entityType: "uhas_location",
          entityId: id,
          beforeData: existing.rows[0],
          afterData: rows[0],
          request,
        },
        client
      );
      return rows[0];
    });

    if (!updated) {
      return NextResponse.json({ error: "Location not found." }, { status: 404 });
    }
    return NextResponse.json({ location: updated });
  } catch (err) {
    if (isPgUniqueViolation(err)) {
      return NextResponse.json({ error: "Location name already exists." }, { status: 409 });
    }
    throw err;
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const authResult = await requireRole(ADMIN_MANAGER_ROLES);
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  if (!isUuid(id)) {
    return NextResponse.json({ error: "Invalid location id." }, { status: 400 });
  }

  const archived = await withTransaction(async (client) => {
    const { rows } = await client.query(
      `UPDATE public.uhas_locations
       SET is_active = FALSE, archived_at = NOW(), updated_at = NOW()
       WHERE id = $1 AND archived_at IS NULL
       RETURNING id, name, archived_at`,
      [id]
    );
    if (!rows[0]) return null;

    await recordAuditLog(
      {
        actorId: authResult.user.id,
        actorRole: authResult.user.role,
        action: "ARCHIVE",
        entityType: "uhas_location",
        entityId: id,
        beforeData: { archived_at: null },
        afterData: rows[0],
        request,
      },
      client
    );
    return rows[0];
  });

  if (!archived) {
    return NextResponse.json({ error: "Location not found." }, { status: 404 });
  }
  return NextResponse.json({ location: archived });
}
