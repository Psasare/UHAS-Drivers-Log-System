import { NextResponse } from "next/server";
import { query, withTransaction } from "@/lib/db";
import { recordAuditLog } from "@/lib/audit";
import {
  ADMIN_MANAGER_ROLES,
  isPgUniqueViolation,
  requireAuthUser,
  requireRole,
} from "@/lib/auth/rbac";
import { nonEmptyString, optionalString } from "@/lib/validation";

export const dynamic = "force-dynamic";

const ORG_TYPES = new Set(["unit", "department", "directorate", "institute"]);

export async function GET() {
  const authResult = await requireAuthUser();
  if (!authResult.ok) return authResult.response;

  const { rows } = await query(
    `SELECT id, name, org_type, code, created_at, updated_at
     FROM public.departments
     WHERE archived_at IS NULL
     ORDER BY org_type ASC, name ASC`
  );

  return NextResponse.json({ departments: rows });
}

export async function POST(request: Request) {
  const authResult = await requireRole(ADMIN_MANAGER_ROLES);
  if (!authResult.ok) return authResult.response;

  const body = await request.json().catch(() => null);
  const name = nonEmptyString(body?.name);
  const orgType = nonEmptyString(body?.org_type);
  const code = optionalString(body?.code)?.toUpperCase() ?? null;

  if (!name || !orgType || !ORG_TYPES.has(orgType)) {
    return NextResponse.json(
      { error: "name and valid org_type (unit, department, directorate, institute) are required." },
      { status: 400 }
    );
  }

  try {
    const created = await withTransaction(async (client) => {
      const { rows } = await client.query(
        `INSERT INTO public.departments (name, org_type, code)
         VALUES ($1, $2, $3)
         RETURNING id, name, org_type, code, created_at, updated_at`,
        [name, orgType, code]
      );
      const dept = rows[0];
      await recordAuditLog(
        {
          actorId: authResult.user.id,
          actorRole: authResult.user.role,
          action: "CREATE",
          entityType: "department",
          entityId: dept.id,
          afterData: dept,
          request,
        },
        client
      );
      return dept;
    });

    return NextResponse.json({ department: created }, { status: 201 });
  } catch (err) {
    if (isPgUniqueViolation(err)) {
      return NextResponse.json({ error: "Department code already exists." }, { status: 409 });
    }
    throw err;
  }
}
