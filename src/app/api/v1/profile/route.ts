import { NextResponse } from "next/server";
import { query, withTransaction } from "@/lib/db";
import { recordAuditLog } from "@/lib/audit";
import {
  ADMIN_MANAGER_ROLES,
  isPgForeignKeyViolation,
  isPgUniqueViolation,
  requireAuthUser,
} from "@/lib/auth/rbac";
import { isUuid, nonEmptyString, optionalString } from "@/lib/validation";

export const dynamic = "force-dynamic";

const ALLOWED_GENDERS = new Set(["male", "female", "other", "prefer_not_to_say"]);

export async function GET() {
  const authResult = await requireAuthUser();
  if (!authResult.ok) return authResult.response;

  const { user } = authResult;

  const [profileRes, departmentsRes] = await Promise.all([
    query(
      `SELECT
         u.id,
         u.auth_user_id,
         u.staff_id,
         u.phone_number,
         u.email,
         u.full_name,
         u.gender,
         u.role,
         u.department_id,
         d.name AS department_name,
         u.account_status,
         u.created_at::text,
         u.updated_at::text,
         dp.license_number,
         dp.license_class,
         dp.license_expiry_date::text
       FROM public.users u
       LEFT JOIN public.departments d ON d.id = u.department_id AND d.archived_at IS NULL
       LEFT JOIN public.driver_profiles dp ON dp.user_id = u.id
       WHERE u.id = $1 AND u.archived_at IS NULL
       LIMIT 1`,
      [user.id]
    ),
    query(
      `SELECT id, name, org_type
       FROM public.departments
       WHERE archived_at IS NULL
       ORDER BY name ASC`
    ),
  ]);

  if (!profileRes.rows[0]) {
    return NextResponse.json({ error: "Profile not found." }, { status: 404 });
  }

  return NextResponse.json({
    profile: profileRes.rows[0],
    departments: departmentsRes.rows,
  });
}

export async function PATCH(request: Request) {
  const authResult = await requireAuthUser();
  if (!authResult.ok) return authResult.response;

  const { user } = authResult;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const fullName = nonEmptyString(body.full_name);
  const phoneNumber = optionalString(body.phone_number);
  const staffId = optionalString(body.staff_id)?.toUpperCase() ?? null;
  const gender = optionalString(body.gender);
  const hasDepartmentField = Object.prototype.hasOwnProperty.call(body, "department_id");
  const requestedDepartmentId = hasDepartmentField ? optionalString(body.department_id) : undefined;

  if (!fullName) {
    return NextResponse.json({ error: "Full name is required." }, { status: 400 });
  }
  if (gender && !ALLOWED_GENDERS.has(gender)) {
    return NextResponse.json({ error: "Invalid gender value." }, { status: 400 });
  }
  if (requestedDepartmentId && !isUuid(requestedDepartmentId)) {
    return NextResponse.json({ error: "Invalid department_id." }, { status: 400 });
  }

  const canChangeDepartment = ADMIN_MANAGER_ROLES.includes(user.role);

  try {
    const updated = await withTransaction(async (client) => {
      const beforeRes = await client.query<{
        id: string;
        auth_user_id: string | null;
        full_name: string;
        phone_number: string | null;
        staff_id: string | null;
        gender: string | null;
        department_id: string | null;
      }>(
        `SELECT id, auth_user_id, full_name, phone_number, staff_id, gender, department_id
         FROM public.users
         WHERE id = $1 AND archived_at IS NULL`,
        [user.id]
      );
      if (!beforeRes.rows[0]) return null;
      const before = beforeRes.rows[0];

      const nextDepartmentId =
        canChangeDepartment && hasDepartmentField ? (requestedDepartmentId ?? null) : before.department_id;

      const { rows } = await client.query(
        `UPDATE public.users
         SET full_name = $2,
             phone_number = $3,
             staff_id = $4,
             gender = $5,
             department_id = $6,
             updated_at = NOW()
         WHERE id = $1 AND archived_at IS NULL
         RETURNING id, auth_user_id, staff_id, phone_number, email, full_name, gender, role, department_id, account_status, updated_at::text`,
        [user.id, fullName, phoneNumber, staffId, gender, nextDepartmentId]
      );

      if (before.auth_user_id && fullName !== before.full_name) {
        await client.query(`UPDATE neon_auth."user" SET name = $2 WHERE id = $1`, [before.auth_user_id, fullName]);
      }

      await recordAuditLog(
        {
          actorId: user.id,
          actorRole: user.role,
          action: "PROFILE_UPDATE",
          entityType: "user",
          entityId: user.id,
          beforeData: {
            full_name: before.full_name,
            phone_number: before.phone_number,
            staff_id: before.staff_id,
            gender: before.gender,
            department_id: before.department_id,
          },
          afterData: {
            full_name: rows[0].full_name,
            phone_number: rows[0].phone_number,
            staff_id: rows[0].staff_id,
            gender: rows[0].gender,
            department_id: rows[0].department_id,
          },
          request,
        },
        client
      );

      return rows[0];
    });

    if (!updated) {
      return NextResponse.json({ error: "Profile not found." }, { status: 404 });
    }

    return NextResponse.json({ profile: updated });
  } catch (err) {
    if (isPgUniqueViolation(err)) {
      return NextResponse.json(
        { error: "That phone number or staff ID is already assigned to another account." },
        { status: 409 }
      );
    }
    if (isPgForeignKeyViolation(err)) {
      return NextResponse.json({ error: "Selected department does not exist." }, { status: 400 });
    }
    throw err;
  }
}
