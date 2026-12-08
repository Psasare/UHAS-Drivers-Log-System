import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/rbac";
import { checkOutShift, DomainError } from "@/lib/driver-logic";
import { isUuid, optionalNumber, optionalString } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const authResult = await requireAuthUser();
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  if (!isUuid(id)) {
    return NextResponse.json({ error: "Invalid shift id." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const closingOdometerKm = optionalNumber(body?.closing_odometer_km);
  const markUnclosed = body?.mark_unclosed === true;

  if (!markUnclosed && (closingOdometerKm === null || closingOdometerKm < 0)) {
    return NextResponse.json(
      { error: "Valid closing_odometer_km is required (or pass mark_unclosed: true)." },
      { status: 400 }
    );
  }

  try {
    const result = await checkOutShift({
      user: authResult.user,
      shiftId: id,
      closingOdometerKm,
      markUnclosed,
      conditionNotes: optionalString(body?.condition_notes),
      clientOccurredAt: optionalString(body?.client_occurred_at),
      request,
    });

    return NextResponse.json({ shift: result.shift, already_closed: result.alreadyClosed });
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message, details: err.details }, { status: err.status });
    }
    throw err;
  }
}
