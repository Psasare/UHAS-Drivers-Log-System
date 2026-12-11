import { NextResponse } from "next/server";
import { withTransaction } from "@/lib/db";
import { recordAuditLog } from "@/lib/audit";
import {
  ADMIN_MANAGER_ROLES,
  isPgForeignKeyViolation,
  isPgUniqueViolation,
  requireRole,
  type UserRole,
} from "@/lib/auth/rbac";
import { revokeNeonAuthSessions } from "@/lib/auth/provision";
import { isUuid, optionalString } from "@/lib/validation";

export const dynamic = "force-dynamic";

const ALL_ROLES = new Set<UserRole>([
  "driver",
  "fleet_officer",
  "department_head",
  "management_auditor",
  "it_admin",
]);

const ACCOUNT_STATUSES = new Set(["active", "on_leave", "suspended"]);

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const authResult = await requireRole(ADMIN_MANAGER_ROLES);
  if (!authResult.ok) return authResult.response;

  const actor = authResult.user;
  const { id } = await context.params;
  if (!isUuid(id)) {
    return NextResponse.json({ error: "Invalid user id." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const fullName = optionalString(body?.full_name);
  const role = optionalString(body?.role) as UserRole | null;
  const hasDepartmentField = body && Object.prototype.hasOwnProperty.call(body, "department_id");
  const departmentId = hasDepartmentField ? optionalString(body?.department_id) : undefined;
  const accountStatus = optionalString(body?.account_status);
  const isDisabled = typeof body?.is_disabled === "boolean" ? body.is_disabled : null;

  if (role && !ALL_ROLES.has(role)) {
    return NextResponse.json({ error: "Invalid role." }, { status: 400 });
  }
  if (accountStatus && !ACCOUNT_STATUSES.has(accountStatus)) {
    return NextResponse.json({ error: "Invalid account_status." }, { status: 400 });
  }
  if (departmentId && !isUuid(departmentId)) {
    return NextResponse.json({ error: "Invalid department_id." }, { status: 400 });
  }
  if (id === actor.id && (isDisabled === true || (role && role !== actor.role))) {
    return NextResponse.json(
      { error: "You cannot disable or change the role of your own active admin account." },
      { status: 400 }
    );
  }

  try {
    let authUserToRevoke: string | null = null;

    const updated = await withTransaction(async (client) => {
      const existing = await client.query<{
        id: string;
        auth_user_id: string | null;
        full_name: string;
        email: string | null;
        role: UserRole;
        department_id: string | null;
        account_status: string;
        is_disabled: boolean;
      }>(
        `SELECT id, auth_user_id, full_name, email, role, department_id, account_status, is_disabled
         FROM public.users
         WHERE id = $1 AND archived_at IS NULL`,
        [id]
      );
      if (!existing.rows[0]) return { kind: "not_found" as const };

      const target = existing.rows[0];
      if (actor.role !== "it_admin") {
        if (target.role === "it_admin" || target.role === "fleet_officer") {
          return { kind: "forbidden" as const };
        }
        if (role && (role === "it_admin" || role === "fleet_officer")) {
          return { kind: "forbidden" as const };
        }
      }

      const nextDepartmentId = hasDepartmentField ? departmentId ?? null : target.department_id;
      const nextDisabled = isDisabled ?? target.is_disabled;
      const nextStatus = accountStatus ?? (nextDisabled ? "suspended" : "active");

      const { rows } = await client.query(
        `UPDATE public.users
         SET full_name = COALESCE($2, full_name),
             role = COALESCE($3, role),
             department_id = $4,
             account_status = $5,
             is_disabled = $6,
             updated_at = NOW()
         WHERE id = $1 AND archived_at IS NULL
         RETURNING id, auth_user_id, staff_id, phone_number, email, full_name, role, department_id, account_status, is_disabled`,
        [id, fullName, role, nextDepartmentId, nextStatus, nextDisabled]
      );

      if (nextDisabled && target.auth_user_id) {
        authUserToRevoke = target.auth_user_id;
      }

      await recordAuditLog(
        {
          actorId: actor.id,
          actorRole: actor.role,
          action: nextDisabled && !target.is_disabled ? "LOCK_USER" : "UPDATE",
          entityType: "user",
          entityId: id,
          beforeData: {
            role: target.role,
            department_id: target.department_id,
            account_status: target.account_status,
            is_disabled: target.is_disabled,
          },
          afterData: {
            role: rows[0].role,
            department_id: rows[0].department_id,
            account_status: rows[0].account_status,
            is_disabled: rows[0].is_disabled,
          },
          request,
        },
        client
      );

      return { kind: "ok" as const, user: rows[0] };
    });

    if (updated.kind === "not_found") {
      return NextResponse.json({ error: "User account not found." }, { status: 404 });
    }
    if (updated.kind === "forbidden") {
      return NextResponse.json(
        { error: "Only a System Administrator (it_admin) can modify admin or fleet officer accounts." },
        { status: 403 }
      );
    }

    if (authUserToRevoke) {
      await revokeNeonAuthSessions(authUserToRevoke);
    }

    return NextResponse.json({ user: updated.user });
  } catch (err) {
    if (isPgUniqueViolation(err)) {
      return NextResponse.json({ error: "Duplicate value conflicts with another user." }, { status: 409 });
    }
    if (isPgForeignKeyViolation(err)) {
      return NextResponse.json({ error: "Selected department does not exist." }, { status: 400 });
    }
    throw err;
  }
}
