import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/rbac";
import { getScopedFleetReport } from "@/lib/reports";
import { generateExcelReport, generatePdfReport } from "@/lib/report-export";
import { isUuid, optionalDateString, optionalString } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const authResult = await requireAuthUser();
  if (!authResult.ok) return authResult.response;

  const { searchParams } = new URL(request.url);
  const format = (searchParams.get("format") || "xlsx").toLowerCase();
  if (format !== "xlsx" && format !== "pdf") {
    return NextResponse.json({ error: "format must be 'xlsx' or 'pdf'." }, { status: 400 });
  }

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

  const stamp = new Date().toISOString().slice(0, 10);

  if (format === "xlsx") {
    const buffer = await generateExcelReport(report);
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="uhas-fleet-report-${stamp}.xlsx"`,
        "Cache-Control": "private, no-store",
      },
    });
  }

  const buffer = await generatePdfReport(report);
  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="uhas-fleet-report-${stamp}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
