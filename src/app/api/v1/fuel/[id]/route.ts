import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/rbac";
import { DomainError } from "@/lib/driver-logic";
import { isValidFuelUnit, updateFuelEntryForCorrection } from "@/lib/fuel-logic";
import { parseMediaKey } from "@/lib/storage";
import { isUuid, optionalNumber, optionalString } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const authResult = await requireAuthUser();
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  if (!isUuid(id)) {
    return NextResponse.json({ error: "Invalid fuel entry id." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const originalQuantity = optionalNumber(body?.original_quantity);
  const originalUnit = body?.original_unit !== undefined ? body.original_unit : null;
  const costPerLitre = optionalNumber(body?.cost_per_litre);
  const totalCost = optionalNumber(body?.total_cost);
  const isFullTank = typeof body?.is_full_tank === "boolean" ? body.is_full_tank : null;
  const odometerKm = optionalNumber(body?.odometer_km);
  const receiptPhotoKey = optionalString(body?.receipt_photo_key);

  if (
    (originalQuantity !== null && originalQuantity <= 0) ||
    (originalUnit !== null && !isValidFuelUnit(originalUnit)) ||
    (costPerLitre !== null && costPerLitre < 0) ||
    (odometerKm !== null && odometerKm < 0) ||
    (receiptPhotoKey && !parseMediaKey(receiptPhotoKey))
  ) {
    return NextResponse.json({ error: "Invalid fuel correction fields." }, { status: 400 });
  }

  try {
    const updated = await updateFuelEntryForCorrection({
      user: authResult.user,
      fuelId: id,
      originalQuantity,
      originalUnit,
      costPerLitre,
      totalCost,
      isFullTank,
      fuelStation: optionalString(body?.fuel_station),
      receiptOrCouponNo: optionalString(body?.receipt_or_coupon_no),
      odometerKm,
      receiptPhotoKey,
      request,
    });
    return NextResponse.json({ fuel_entry: updated });
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
