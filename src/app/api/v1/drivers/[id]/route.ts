import { NextResponse } from "next/server";
import { withTransaction } from "@/lib/db";
import { recordAuditLog } from "@/lib/audit";
import {
  ADMIN_MANAGER_ROLES,
  isPgForeignKeyViolation,
  isPgUniqueViolation,
  requireRole,
} from "@/lib/auth/rbac";
import { isUuid, optionalDateString, optionalString } from "@/lib/validation";

export const dynamic = "force-dynamic";

const GENDERS = new Set(["male", "female", "other", "prefer_not_to_say"]);
const ACCOUNT_STATUSES = new Set(["active", "on_leave", "suspended"]);

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const authResult = await requireRole(ADMIN_MANAGER_ROLES);
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  if (!isUuid(id)) {
    return NextResponse.json({ error: "Invalid driver id." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const fullName = optionalString(body?.full_name);
  const phoneNumber = optionalString(body?.phone_number);
  const email = optionalString(body?.email)?.toLowerCase() ?? null;
  const staffId = optionalString(body?.staff_id)?.toUpperCase() ?? null;
  const gender = optionalString(body?.gender);
  const departmentId = optionalString(body?.department_id);
  const accountStatus = optionalString(body?.account_status);
  const isDisabled = typeof body?.is_disabled === "boolean" ? body.is_disabled : null;
  const licenseNumber = optionalString(body?.license_number)?.toUpperCase() ?? null;
  const licenseClass = optionalString(body?.license_class)?.toUpperCase() ?? null;
  const licenseExpiryDate = optionalDateString(body?.license_expiry_date);

  if (
    (gender && !GENDERS.has(gender)) ||
    (accountStatus && !ACCOUNT_STATUSES.has(accountStatus)) ||
    (departmentId && !isUuid(departmentId))
  ) {
    return NextResponse.json({ error: "Invalid driver update fields." }, { status: 400 });
  }

  try {
    const updated = await withTransaction(async (client) => {
      const existing = await client.query(
        `SELECT u.id, u.staff_id, u.phone_number, u.email, u.full_name, u.gender, u.department_id,
                u.account_status, u.is_disabled, dp.license_number, dp.license_class, dp.license_expiry_date
         FROM public.users u
         LEFT JOIN public.driver_profiles dp ON dp.user_id = u.id
         WHERE u.id = $1 AND u.role = 'driver' AND u.archived_at IS NULL`,
        [id]
      );
      if (!existing.rows[0]) return null;

      const userRes = await client.query(
        `UPDATE public.users
         SET full_name = COALESCE($2, full_name),
             phone_number = COALESCE($3, phone_number),
             email = COALESCE($4, email),
             staff_id = COALESCE($5, staff_id),
             gender = COALESCE($6, gender),
             department_id = COALESCE($7, department_id),
             account_status = COALESCE($8, account_status),
             is_disabled = COALESCE($9, is_disabled),
             updated_at = NOW()
         WHERE id = $1 AND role = 'driver' AND archived_at IS NULL
         RETURNING id, staff_id, phone_number, email, full_name, gender, department_id, account_status, is_disabled`,
        [id, fullName, phoneNumber, email, staffId, gender, departmentId, accountStatus, isDisabled]
      );

      let profileRow = {
        license_number: existing.rows[0].license_number,
        license_class: existing.rows[0].license_class,
        license_expiry_date: existing.rows[0].license_expiry_date,
      };

      if (licenseNumber || licenseClass || licenseExpiryDate) {
        if (existing.rows[0].license_number) {
          const profRes = await client.query(
            `UPDATE public.driver_profiles
             SET license_number = COALESCE($2, license_number),
                 license_class = COALESCE($3, license_class),
                 license_expiry_date = COALESCE($4, license_expiry_date),
                 updated_at = NOW()
             WHERE user_id = $1
             RETURNING license_number, license_class, license_expiry_date`,
            [id, licenseNumber, licenseClass, licenseExpiryDate]
          );
          profileRow = profRes.rows[0];
        } else if (licenseNumber && licenseClass && licenseExpiryDate) {
          const profRes = await client.query(
            `INSERT INTO public.driver_profiles (user_id, license_number, license_class, license_expiry_date)
             VALUES ($1, $2, $3, $4)
             RETURNING license_number, license_class, license_expiry_date`,
            [id, licenseNumber, licenseClass, licenseExpiryDate]
          );
          profileRow = profRes.rows[0];
        }
      }

      if (isDisabled === true) {
        await client.query(`UPDATE public.sessions SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL`, [
          id,
        ]);
      }

      const afterData = { ...userRes.rows[0], ...profileRow };
      await recordAuditLog(
        {
          actorId: authResult.user.id,
          actorRole: authResult.user.role,
          action: "UPDATE",
          entityType: "driver",
          entityId: id,
          beforeData: existing.rows[0],
          afterData,
          request,
        },
        client
      );
      return afterData;
    });

    if (!updated) {
      return NextResponse.json({ error: "Driver not found." }, { status: 404 });
    }
    return NextResponse.json({ driver: updated });
  } catch (err) {
    if (isPgUniqueViolation(err)) {
      return NextResponse.json(
        { error: "Staff ID, phone number, email, or license number already exists." },
        { status: 409 }
      );
    }
    if (isPgForeignKeyViolation(err)) {
      return NextResponse.json({ error: "Selected department not found." }, { status: 400 });
    }
    throw err;
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const authResult = await requireRole(ADMIN_MANAGER_ROLES);
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  if (!isUuid(id)) {
    return NextResponse.json({ error: "Invalid driver id." }, { status: 400 });
  }

  const archived = await withTransaction(async (client) => {
    const { rows } = await client.query(
      `UPDATE public.users
       SET archived_at = NOW(), is_disabled = TRUE, updated_at = NOW()
       WHERE id = $1 AND role = 'driver' AND archived_at IS NULL
       RETURNING id, full_name, archived_at`,
      [id]
    );
    if (!rows[0]) return null;

    await client.query(`UPDATE public.vehicles SET assigned_driver_id = NULL WHERE assigned_driver_id = $1`, [id]);
    await client.query(`UPDATE public.sessions SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL`, [id]);

    await recordAuditLog(
      {
        actorId: authResult.user.id,
        actorRole: authResult.user.role,
        action: "ARCHIVE",
        entityType: "driver",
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
    return NextResponse.json({ error: "Driver not found." }, { status: 404 });
  }
  return NextResponse.json({ driver: archived });
}
