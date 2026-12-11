import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAuthUser } from "@/lib/auth/rbac";
import { DomainError } from "@/lib/driver-logic";
import { createMaintenanceEntry, WORK_TYPES } from "@/lib/maintenance-logic";
import { parseMediaKey } from "@/lib/storage";
import { isUuid, nonEmptyString, optionalDateString, optionalNumber, optionalString } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const authResult = await requireAuthUser();
  if (!authResult.ok) return authResult.response;

  const { user } = authResult;
  const { searchParams } = new URL(request.url);
  const statusFilter = optionalString(searchParams.get("status"));

  const params: unknown[] = [];
  const clauses: string[] = ["m.archived_at IS NULL"];

  if (user.role === "driver") {
    params.push(user.id);
    clauses.push(`m.reported_by_driver_id = $${params.length}`);
  } else if (user.role === "department_head") {
    if (!user.department_id) return NextResponse.json({ maintenance_entries: [] });
    params.push(user.department_id);
    clauses.push(`m.department_id_snapshot = $${params.length}`);
  }

  if (statusFilter && ["submitted", "approved", "needs_correction", "rejected"].includes(statusFilter)) {
    params.push(statusFilter);
    clauses.push(`m.approval_status = $${params.length}`);
  }

  const { rows } = await query(
    `SELECT
       m.id,
       m.vehicle_id,
       v.registration_number AS vehicle_registration,
       m.reported_by_driver_id,
       u.full_name AS reported_by_name,
       d.name AS department_name,
       m.work_type,
       m.description,
       m.parts_replaced,
       m.workshop_name,
       m.cost::text,
       m.odometer_km::text,
       m.receipt_photo_key,
       m.next_service_due_date_set::text,
       m.next_service_due_km_set::text,
       m.approval_status,
       m.review_note,
       m.client_occurred_at::text
     FROM public.maintenance_entries m
     JOIN public.vehicles v ON v.id = m.vehicle_id
     JOIN public.departments d ON d.id = m.department_id_snapshot
     LEFT JOIN public.users u ON u.id = m.reported_by_driver_id
     WHERE ${clauses.join(" AND ")}
     ORDER BY (m.approval_status = 'submitted') DESC, m.client_occurred_at DESC
     LIMIT 100`,
    params
  );

  return NextResponse.json({ maintenance_entries: rows });
}

export async function POST(request: Request) {
  const authResult = await requireAuthUser();
  if (!authResult.ok) return authResult.response;

  const body = await request.json().catch(() => null);
  const vehicleId = optionalString(body?.vehicle_id);
  const workType = nonEmptyString(body?.work_type);
  const description = nonEmptyString(body?.description);
  const cost = optionalNumber(body?.cost) ?? 0;
  const odometerKm = optionalNumber(body?.odometer_km);
  const receiptPhotoKey = optionalString(body?.receipt_photo_key);
  const nextServiceDueDateSet = optionalDateString(body?.next_service_due_date_set);
  const nextServiceDueKmSet = optionalNumber(body?.next_service_due_km_set);
  const idempotencyKey = optionalString(body?.idempotency_key);

  if (
    !vehicleId ||
    !isUuid(vehicleId) ||
    !workType ||
    !WORK_TYPES.has(workType) ||
    !description ||
    cost < 0 ||
    (odometerKm !== null && odometerKm < 0) ||
    (idempotencyKey && !isUuid(idempotencyKey)) ||
    (receiptPhotoKey && !parseMediaKey(receiptPhotoKey))
  ) {
    return NextResponse.json(
      { error: "Valid vehicle_id, work_type, description, and non-negative cost are required." },
      { status: 400 }
    );
  }

  try {
    const result = await createMaintenanceEntry({
      user: authResult.user,
      vehicleId,
      workType,
      description,
      partsReplaced: optionalString(body?.parts_replaced),
      workshopName: optionalString(body?.workshop_name),
      cost,
      odometerKm,
      receiptPhotoKey,
      nextServiceDueDateSet,
      nextServiceDueKmSet,
      autoApprove: body?.auto_approve === true,
      idempotencyKey,
      clientOccurredAt: optionalString(body?.client_occurred_at),
      request,
    });
    return NextResponse.json(
      { maintenance_entry: result.entry, duplicate_ignored: result.duplicateIgnored },
      { status: result.duplicateIgnored ? 200 : 201 }
    );
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
