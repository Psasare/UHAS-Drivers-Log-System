import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/rbac";
import { checkInShift, DomainError } from "@/lib/driver-logic";
import { isUuid, optionalNumber, optionalString } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const authResult = await requireAuthUser();
  if (!authResult.ok) return authResult.response;

  const body = await request.json().catch(() => null);
  const vehicleId = optionalString(body?.vehicle_id);
  const openingOdometerKm = optionalNumber(body?.opening_odometer_km);
  const idempotencyKey = optionalString(body?.idempotency_key);

  if (!vehicleId || !isUuid(vehicleId) || openingOdometerKm === null || openingOdometerKm < 0) {
    return NextResponse.json(
      { error: "Valid vehicle_id and non-negative opening_odometer_km are required." },
      { status: 400 }
    );
  }
  if (idempotencyKey && !isUuid(idempotencyKey)) {
    return NextResponse.json({ error: "idempotency_key must be a valid UUID." }, { status: 400 });
  }

  try {
    const result = await checkInShift({
      user: authResult.user,
      vehicleId,
      openingOdometerKm,
      checklist: body?.checklist_json ?? body?.checklist,
      conditionNotes: optionalString(body?.condition_notes),
      idempotencyKey,
      clientOccurredAt: optionalString(body?.client_occurred_at),
      flagPriorUnclosed: body?.flag_prior_unclosed === true,
      request,
    });

    return NextResponse.json(
      {
        shift: result.shift,
        duplicate_ignored: result.duplicateIgnored,
        issue_report: result.issueReport,
      },
      { status: result.duplicateIgnored ? 200 : 201 }
    );
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message, details: err.details }, { status: err.status });
    }
    throw err;
  }
}
