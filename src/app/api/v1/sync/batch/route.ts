import { NextResponse } from "next/server";
import { query, withTransaction } from "@/lib/db";
import { recordAuditLog } from "@/lib/audit";
import { requireAuthUser } from "@/lib/auth/rbac";
import {
  appendBreadcrumbs,
  checkInShift,
  checkOutShift,
  DomainError,
  endTrip,
  startTrip,
} from "@/lib/driver-logic";
import { createFuelEntry, isValidFuelUnit } from "@/lib/fuel-logic";
import { createMaintenanceEntry, WORK_TYPES } from "@/lib/maintenance-logic";
import type { BreadcrumbPoint } from "@/lib/geo";
import { isUuid, nonEmptyString, optionalNumber, optionalString } from "@/lib/validation";

export const dynamic = "force-dynamic";

interface IncomingMutation {
  idempotency_key: string;
  type: string;
  client_occurred_at: string;
  payload: Record<string, unknown>;
}

const CAUSAL_ORDER: Record<string, number> = {
  SHIFT_CHECK_IN: 1,
  TRIP_START: 2,
  TRIP_BREADCRUMBS: 3,
  TRIP_END: 4,
  FUEL_CREATE: 5,
  EXPENSE_CREATE: 6,
  SHIFT_CHECK_OUT: 7,
  ISSUE_CREATE: 8,
};

async function resolveShiftId(
  payload: Record<string, unknown>,
  shiftKeyMap: Map<string, string>
): Promise<string | null> {
  const direct = optionalString(payload.shift_id);
  if (direct && isUuid(direct)) return direct;

  const key = optionalString(payload.shift_idempotency_key);
  if (!key || !isUuid(key)) return null;
  if (shiftKeyMap.has(key)) return shiftKeyMap.get(key)!;

  const found = await query<{ id: string }>(
    `SELECT id FROM public.daily_shifts WHERE idempotency_key = $1 LIMIT 1`,
    [key]
  );
  if (found.rows[0]) {
    shiftKeyMap.set(key, found.rows[0].id);
    return found.rows[0].id;
  }
  return null;
}

async function resolveTripId(
  payload: Record<string, unknown>,
  tripKeyMap: Map<string, string>
): Promise<string | null> {
  const direct = optionalString(payload.trip_id);
  if (direct && isUuid(direct)) return direct;

  const key = optionalString(payload.trip_idempotency_key);
  if (!key || !isUuid(key)) return null;
  if (tripKeyMap.has(key)) return tripKeyMap.get(key)!;

  const found = await query<{ id: string }>(
    `SELECT id FROM public.trips WHERE idempotency_key = $1 LIMIT 1`,
    [key]
  );
  if (found.rows[0]) {
    tripKeyMap.set(key, found.rows[0].id);
    return found.rows[0].id;
  }
  return null;
}

export async function POST(request: Request) {
  const authResult = await requireAuthUser();
  if (!authResult.ok) return authResult.response;

  const body = await request.json().catch(() => null);
  const rawMutations = Array.isArray(body?.mutations) ? (body.mutations as IncomingMutation[]) : null;
  if (!rawMutations || rawMutations.length === 0 || rawMutations.length > 100) {
    return NextResponse.json(
      { error: "mutations array must contain between 1 and 100 items." },
      { status: 400 }
    );
  }

  // Sort chronologically by client_occurred_at, breaking ties by causal order
  const sorted = [...rawMutations].sort((a, b) => {
    const tA = new Date(a?.client_occurred_at || 0).getTime();
    const tB = new Date(b?.client_occurred_at || 0).getTime();
    if (tA !== tB) return tA - tB;
    return (CAUSAL_ORDER[a?.type] ?? 99) - (CAUSAL_ORDER[b?.type] ?? 99);
  });

  const shiftKeyMap = new Map<string, string>();
  const tripKeyMap = new Map<string, string>();
  const results: Array<{
    idempotency_key: string;
    type: string;
    status: "applied" | "duplicate_ignored" | "validation_error";
    server_id?: string;
    error?: string;
  }> = [];

  for (const item of sorted) {
    const key = optionalString(item?.idempotency_key);
    const type = nonEmptyString(item?.type) ?? "UNKNOWN";
    const payload = typeof item?.payload === "object" && item.payload !== null ? item.payload : {};

    if (!key || !isUuid(key)) {
      results.push({
        idempotency_key: String(item?.idempotency_key ?? ""),
        type,
        status: "validation_error",
        error: "Valid UUID idempotency_key is required.",
      });
      continue;
    }

    try {
      if (type === "SHIFT_CHECK_IN") {
        const vehicleId = optionalString(payload.vehicle_id);
        const openingOdo = optionalNumber(payload.opening_odometer_km);
        if (!vehicleId || !isUuid(vehicleId) || openingOdo === null || openingOdo < 0) {
          throw new DomainError("Valid vehicle_id and opening_odometer_km are required.", 400);
        }
        const res = await checkInShift({
          user: authResult.user,
          vehicleId,
          openingOdometerKm: openingOdo,
          checklist: payload.checklist_json ?? payload.checklist,
          conditionNotes: optionalString(payload.condition_notes),
          idempotencyKey: key,
          clientOccurredAt: item.client_occurred_at,
          flagPriorUnclosed: payload.flag_prior_unclosed === true,
          request,
        });
        shiftKeyMap.set(key, res.shift.id);
        results.push({
          idempotency_key: key,
          type,
          status: res.duplicateIgnored ? "duplicate_ignored" : "applied",
          server_id: res.shift.id,
        });
      } else if (type === "TRIP_START") {
        const purpose = nonEmptyString(payload.purpose);
        const startOdo = optionalNumber(payload.start_odometer_km);
        if (!purpose || startOdo === null || startOdo < 0) {
          throw new DomainError("purpose and start_odometer_km are required.", 400);
        }
        const shiftId = await resolveShiftId(payload, shiftKeyMap);
        const res = await startTrip({
          user: authResult.user,
          shiftId,
          purpose,
          startOdometerKm: startOdo,
          startLat: optionalNumber(payload.start_lat),
          startLng: optionalNumber(payload.start_lng),
          startPlaceName: optionalString(payload.start_place_name),
          passengersSummary: optionalString(payload.passengers_summary),
          notes: optionalString(payload.notes),
          idempotencyKey: key,
          clientStartedAt: item.client_occurred_at,
          request,
        });
        tripKeyMap.set(key, res.trip.id);
        results.push({
          idempotency_key: key,
          type,
          status: res.duplicateIgnored ? "duplicate_ignored" : "applied",
          server_id: res.trip.id,
        });
      } else if (type === "TRIP_BREADCRUMBS") {
        const tripId = await resolveTripId(payload, tripKeyMap);
        const rawPoints = Array.isArray(payload.points) ? payload.points : [];
        if (!tripId || rawPoints.length === 0) {
          throw new DomainError("Valid trip reference and non-empty points array are required.", 400);
        }
        const points: BreadcrumbPoint[] = rawPoints.map((p: Record<string, unknown>) => ({
          latitude: Number(p?.latitude),
          longitude: Number(p?.longitude),
          accuracy_meters: p?.accuracy_meters != null ? Number(p.accuracy_meters) : null,
          speed_mps: p?.speed_mps != null ? Number(p.speed_mps) : null,
          recorded_at: typeof p?.recorded_at === "string" ? p.recorded_at : item.client_occurred_at,
        }));
        await appendBreadcrumbs({ user: authResult.user, tripId, points });
        results.push({ idempotency_key: key, type, status: "applied", server_id: tripId });
      } else if (type === "TRIP_END") {
        const tripId = await resolveTripId(payload, tripKeyMap);
        const endOdo = optionalNumber(payload.end_odometer_km);
        if (!tripId || endOdo === null || endOdo < 0) {
          throw new DomainError("Valid trip reference and end_odometer_km are required.", 400);
        }
        const res = await endTrip({
          user: authResult.user,
          tripId,
          endOdometerKm: endOdo,
          endLat: optionalNumber(payload.end_lat),
          endLng: optionalNumber(payload.end_lng),
          endPlaceName: optionalString(payload.end_place_name),
          notes: optionalString(payload.notes),
          clientEndedAt: item.client_occurred_at,
          request,
        });
        results.push({
          idempotency_key: key,
          type,
          status: res.alreadyCompleted ? "duplicate_ignored" : "applied",
          server_id: res.trip.id,
        });
      } else if (type === "SHIFT_CHECK_OUT") {
        const shiftId = await resolveShiftId(payload, shiftKeyMap);
        if (!shiftId) {
          throw new DomainError("Valid shift_id or shift_idempotency_key is required.", 400);
        }
        const res = await checkOutShift({
          user: authResult.user,
          shiftId,
          closingOdometerKm: optionalNumber(payload.closing_odometer_km),
          markUnclosed: payload.mark_unclosed === true,
          conditionNotes: optionalString(payload.condition_notes),
          clientOccurredAt: item.client_occurred_at,
          request,
        });
        results.push({
          idempotency_key: key,
          type,
          status: res.alreadyClosed ? "duplicate_ignored" : "applied",
          server_id: res.shift.id,
        });
      } else if (type === "FUEL_CREATE") {
        const vehicleId = optionalString(payload.vehicle_id);
        const qty = optionalNumber(payload.original_quantity);
        const unit = payload.original_unit ?? "litres";
        const costPerLitre = optionalNumber(payload.cost_per_litre);
        const station = nonEmptyString(payload.fuel_station);
        const odometerKm = optionalNumber(payload.odometer_km);
        if (
          !vehicleId ||
          !isUuid(vehicleId) ||
          qty === null ||
          qty <= 0 ||
          !isValidFuelUnit(unit) ||
          costPerLitre === null ||
          costPerLitre < 0 ||
          !station ||
          odometerKm === null ||
          odometerKm < 0
        ) {
          throw new DomainError("Invalid FUEL_CREATE fields.", 400);
        }
        const res = await createFuelEntry({
          user: authResult.user,
          vehicleId,
          originalQuantity: qty,
          originalUnit: unit,
          costPerLitre,
          totalCost: optionalNumber(payload.total_cost),
          isFullTank: payload.is_full_tank === true,
          fuelStation: station,
          receiptOrCouponNo: optionalString(payload.receipt_or_coupon_no),
          odometerKm,
          receiptPhotoKey: optionalString(payload.receipt_photo_key),
          idempotencyKey: key,
          clientOccurredAt: item.client_occurred_at,
          request,
        });
        results.push({
          idempotency_key: key,
          type,
          status: res.duplicateIgnored ? "duplicate_ignored" : "applied",
          server_id: res.fuelEntry.id,
        });
      } else if (type === "EXPENSE_CREATE") {
        const vehicleId = optionalString(payload.vehicle_id);
        const workType = nonEmptyString(payload.work_type) ?? "daily_expense";
        const description = nonEmptyString(payload.description);
        const cost = optionalNumber(payload.cost) ?? 0;
        if (!vehicleId || !isUuid(vehicleId) || !WORK_TYPES.has(workType) || !description || cost < 0) {
          throw new DomainError("Invalid EXPENSE_CREATE fields.", 400);
        }
        const res = await createMaintenanceEntry({
          user: authResult.user,
          vehicleId,
          workType,
          description,
          partsReplaced: optionalString(payload.parts_replaced),
          workshopName: optionalString(payload.workshop_name),
          cost,
          odometerKm: optionalNumber(payload.odometer_km),
          receiptPhotoKey: optionalString(payload.receipt_photo_key),
          idempotencyKey: key,
          clientOccurredAt: item.client_occurred_at,
          request,
        });
        results.push({
          idempotency_key: key,
          type,
          status: res.duplicateIgnored ? "duplicate_ignored" : "applied",
          server_id: res.entry.id,
        });
      } else if (type === "ISSUE_CREATE") {
        const vehicleId = optionalString(payload.vehicle_id);
        const description = nonEmptyString(payload.description);
        if (!vehicleId || !isUuid(vehicleId) || !description) {
          throw new DomainError("vehicle_id and description are required for ISSUE_CREATE.", 400);
        }
        const shiftId = await resolveShiftId(payload, shiftKeyMap);
        const issue = await withTransaction(async (client) => {
          const existing = await client.query(
            `SELECT id FROM public.maintenance_entries WHERE idempotency_key = $1 LIMIT 1`,
            [key]
          );
          if (existing.rows[0]) return { id: existing.rows[0].id, dup: true };

          const vehRes = await client.query<{ assigned_department_id: string | null }>(
            `SELECT assigned_department_id FROM public.vehicles WHERE id = $1 AND archived_at IS NULL LIMIT 1`,
            [vehicleId]
          );
          if (!vehRes.rows[0]) throw new DomainError("Vehicle not found.", 404);

          const deptId =
            vehRes.rows[0].assigned_department_id ||
            authResult.user.department_id ||
            (await client.query(`SELECT id FROM public.departments WHERE archived_at IS NULL LIMIT 1`)).rows[0]?.id;

          const ins = await client.query(
            `INSERT INTO public.maintenance_entries (
               idempotency_key, vehicle_id, reported_by_driver_id, shift_id, department_id_snapshot,
               work_type, description, cost, odometer_km, approval_status, client_occurred_at
             )
             VALUES ($1, $2, $3, $4, $5, 'driver_issue_report', $6, 0, $7, 'submitted', $8)
             RETURNING id`,
            [
              key,
              vehicleId,
              authResult.user.id,
              shiftId,
              deptId,
              description,
              optionalNumber(payload.odometer_km),
              item.client_occurred_at || new Date().toISOString(),
            ]
          );
          await recordAuditLog(
            {
              actorId: authResult.user.id,
              actorRole: authResult.user.role,
              action: "ISSUE_CREATE",
              entityType: "maintenance_entry",
              entityId: ins.rows[0].id,
              afterData: { vehicle_id: vehicleId, description },
              request,
            },
            client
          );
          return { id: ins.rows[0].id, dup: false };
        });
        results.push({
          idempotency_key: key,
          type,
          status: issue.dup ? "duplicate_ignored" : "applied",
          server_id: issue.id,
        });
      } else {
        results.push({
          idempotency_key: key,
          type,
          status: "validation_error",
          error: `Unsupported mutation type: ${type}`,
        });
      }
    } catch (err) {
      results.push({
        idempotency_key: key,
        type,
        status: "validation_error",
        error: err instanceof Error ? err.message : "Failed to process mutation.",
      });
    }
  }

  return NextResponse.json({ results });
}
