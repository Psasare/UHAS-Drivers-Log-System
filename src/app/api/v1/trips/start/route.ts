import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/rbac";
import { DomainError, startTrip } from "@/lib/driver-logic";
import { isUuid, nonEmptyString, optionalNumber, optionalString } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const authResult = await requireAuthUser();
  if (!authResult.ok) return authResult.response;

  const body = await request.json().catch(() => null);
  const purpose = nonEmptyString(body?.purpose);
  const startOdometerKm = optionalNumber(body?.start_odometer_km);
  const shiftId = optionalString(body?.shift_id);
  const idempotencyKey = optionalString(body?.idempotency_key);
  const startLat = optionalNumber(body?.start_lat);
  const startLng = optionalNumber(body?.start_lng);

  if (!purpose || startOdometerKm === null || startOdometerKm < 0) {
    return NextResponse.json(
      { error: "purpose and non-negative start_odometer_km are required." },
      { status: 400 }
    );
  }
  if ((shiftId && !isUuid(shiftId)) || (idempotencyKey && !isUuid(idempotencyKey))) {
    return NextResponse.json({ error: "shift_id and idempotency_key must be valid UUIDs." }, { status: 400 });
  }

  try {
    const result = await startTrip({
      user: authResult.user,
      shiftId,
      purpose,
      startOdometerKm,
      startLat,
      startLng,
      startPlaceName: optionalString(body?.start_place_name),
      passengersSummary: optionalString(body?.passengers_summary),
      notes: optionalString(body?.notes),
      idempotencyKey,
      clientStartedAt: optionalString(body?.client_started_at),
      request,
    });

    return NextResponse.json(
      { trip: result.trip, duplicate_ignored: result.duplicateIgnored },
      { status: result.duplicateIgnored ? 200 : 201 }
    );
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message, details: err.details }, { status: err.status });
    }
    throw err;
  }
}
