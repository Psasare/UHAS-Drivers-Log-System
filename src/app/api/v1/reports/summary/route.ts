import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/rbac";
import { getScopedFleetReport } from "@/lib/reports";
import { isUuid, optionalDateString, optionalString } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const authResult = await requireAuthUser();
  if (!authResult.ok) return authResult.response;

  const { searchParams } = new URL(request.url);
  const from = optionalDateString(searchParams.get("from"));
  const to = optionalDateString(searchParams.get("to"));
  const departmentId = optionalString(searchParams.get("department_id"));
  const vehicleId = optionalString(searchParams.get("vehicle_id"));
  const driverId = optionalString(searchParams.get("driver_id"));

  if (
    (departmentId && !isUuid(departmentId)) ||
    (vehicleId && !isUuid(vehicleId)) ||
    (driverId && !isUuid(driverId))
  ) {
    return NextResponse.json({ error: "Invalid filter UUID." }, { status: 400 });
  }

  const report = await getScopedFleetReport(authResult.user, {
    from,
    to,
    departmentId,
    vehicleId,
    driverId,
  });

  return NextResponse.json({ report });
}
