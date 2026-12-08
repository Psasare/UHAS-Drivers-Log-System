import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/rbac";
import { DomainError, endTrip } from "@/lib/driver-logic";
import { isUuid, optionalNumber, optionalString } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const authResult = await requireAuthUser();
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  if (!isUuid(id)) {
    return NextResponse.json({ error: "Invalid trip id." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const endOdometerKm = optionalNumber(body?.end_odometer_km);
  if (endOdometerKm === null || endOdometerKm < 0) {
    return NextResponse.json({ error: "Non-negative end_odometer_km is required." }, { status: 400 });
  }

  try {
    const result = await endTrip({
      user: authResult.user,
      tripId: id,
      endOdometerKm,
      endLat: optionalNumber(body?.end_lat),
      endLng: optionalNumber(body?.end_lng),
      endPlaceName: optionalString(body?.end_place_name),
      notes: optionalString(body?.notes),
      clientEndedAt: optionalString(body?.client_ended_at),
      request,
    });

    return NextResponse.json({
      trip: result.trip,
      already_completed: result.alreadyCompleted,
      anomaly_raised: result.anomalyRaised,
    });
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message, details: err.details }, { status: err.status });
    }
    throw err;
  }
}
