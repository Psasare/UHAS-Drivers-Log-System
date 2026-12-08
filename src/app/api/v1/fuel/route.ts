import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAuthUser } from "@/lib/auth/rbac";
import { DomainError } from "@/lib/driver-logic";
import { createFuelEntry, isValidFuelUnit } from "@/lib/fuel-logic";
import { parseMediaKey } from "@/lib/storage";
import { isUuid, nonEmptyString, optionalNumber, optionalString } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const authResult = await requireAuthUser();
  if (!authResult.ok) return authResult.response;

  const { user } = authResult;
  const { searchParams } = new URL(request.url);
  const statusFilter = optionalString(searchParams.get("status"));

  const params: unknown[] = [];
  const clauses: string[] = ["f.archived_at IS NULL"];

  if (user.role === "driver") {
    params.push(user.id);
    clauses.push(`f.driver_id = $${params.length}`);
  } else if (user.role === "department_head") {
    if (!user.department_id) {
      return NextResponse.json({ fuel_entries: [] });
    }
    params.push(user.department_id);
    clauses.push(`f.department_id_snapshot = $${params.length}`);
  }

  if (statusFilter && ["submitted", "approved", "needs_correction", "rejected"].includes(statusFilter)) {
    params.push(statusFilter);
    clauses.push(`f.approval_status = $${params.length}`);
  }

  const { rows } = await query(
    `SELECT
       f.id,
       f.driver_id,
       u.full_name AS driver_name,
       f.vehicle_id,
       v.registration_number AS vehicle_registration,
       f.department_id_snapshot,
       d.name AS department_name,
       f.original_quantity::text,
       f.original_unit,
       f.litres_normalized::text,
       f.cost_per_litre::text,
       f.total_cost::text,
       f.is_full_tank,
       f.fuel_station,
       f.receipt_or_coupon_no,
       f.odometer_km::text,
       f.receipt_photo_key,
       f.approval_status,
       f.review_note,
       f.computed_km_per_litre::text,
       f.client_occurred_at::text,
       f.server_received_at::text
     FROM public.fuel_entries f
     JOIN public.users u ON u.id = f.driver_id
     JOIN public.vehicles v ON v.id = f.vehicle_id
     JOIN public.departments d ON d.id = f.department_id_snapshot
     WHERE ${clauses.join(" AND ")}
     ORDER BY f.client_occurred_at DESC
     LIMIT 100`,
    params
  );

  return NextResponse.json({ fuel_entries: rows });
}

export async function POST(request: Request) {
  const authResult = await requireAuthUser();
  if (!authResult.ok) return authResult.response;

  const body = await request.json().catch(() => null);
  const vehicleId = optionalString(body?.vehicle_id);
  const originalQuantity = optionalNumber(body?.original_quantity);
  const originalUnit = body?.original_unit ?? "litres";
  const costPerLitre = optionalNumber(body?.cost_per_litre);
  const totalCost = optionalNumber(body?.total_cost);
  const isFullTank = body?.is_full_tank === true;
  const fuelStation = nonEmptyString(body?.fuel_station);
  const odometerKm = optionalNumber(body?.odometer_km);
  const receiptPhotoKey = optionalString(body?.receipt_photo_key);
  const idempotencyKey = optionalString(body?.idempotency_key);

  if (
    !vehicleId ||
    !isUuid(vehicleId) ||
    originalQuantity === null ||
    originalQuantity <= 0 ||
    !isValidFuelUnit(originalUnit) ||
    costPerLitre === null ||
    costPerLitre < 0 ||
    !fuelStation ||
    odometerKm === null ||
    odometerKm < 0
  ) {
    return NextResponse.json(
      {
        error:
          "Valid vehicle_id, original_quantity (>0), original_unit, cost_per_litre, fuel_station, and odometer_km are required.",
      },
      { status: 400 }
    );
  }
  if (idempotencyKey && !isUuid(idempotencyKey)) {
    return NextResponse.json({ error: "idempotency_key must be a valid UUID." }, { status: 400 });
  }
  if (receiptPhotoKey && !parseMediaKey(receiptPhotoKey)) {
    return NextResponse.json({ error: "Invalid receipt_photo_key." }, { status: 400 });
  }

  try {
    const result = await createFuelEntry({
      user: authResult.user,
      vehicleId,
      originalQuantity,
      originalUnit,
      costPerLitre,
      totalCost,
      isFullTank,
      fuelStation,
      receiptOrCouponNo: optionalString(body?.receipt_or_coupon_no),
      odometerKm,
      receiptPhotoKey,
      idempotencyKey,
      clientOccurredAt: optionalString(body?.client_occurred_at),
      request,
    });

    return NextResponse.json(
      {
        fuel_entry: result.fuelEntry,
        duplicate_ignored: result.duplicateIgnored,
        anomalies: result.anomalies,
      },
      { status: result.duplicateIgnored ? 200 : 201 }
    );
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
