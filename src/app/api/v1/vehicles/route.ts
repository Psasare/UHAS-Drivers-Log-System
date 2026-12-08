import { NextResponse } from "next/server";
import { query, withTransaction } from "@/lib/db";
import { recordAuditLog } from "@/lib/audit";
import {
  ADMIN_MANAGER_ROLES,
  isPgForeignKeyViolation,
  isPgUniqueViolation,
  requireAuthUser,
  requireRole,
} from "@/lib/auth/rbac";
import {
  isUuid,
  nonEmptyString,
  optionalDateString,
  optionalNumber,
  optionalString,
} from "@/lib/validation";

export const dynamic = "force-dynamic";

const VEHICLE_TYPES = new Set(["pickup_truck", "suv", "saloon_car", "bus", "van", "other"]);
const FUEL_TYPES = new Set(["petrol", "diesel"]);
const ODOMETER_STATUSES = new Set(["working", "faulty"]);

export async function GET() {
  const authResult = await requireAuthUser();
  if (!authResult.ok) return authResult.response;

  const { user } = authResult;
  const params: unknown[] = [];
  let scopeSql = "";

  if (user.role === "driver") {
    params.push(user.id);
    scopeSql = `AND v.assigned_driver_id = $${params.length}`;
  } else if (user.role === "department_head") {
    if (!user.department_id) {
      return NextResponse.json({ vehicles: [] });
    }
    params.push(user.department_id);
    scopeSql = `AND v.assigned_department_id = $${params.length}`;
  }

  const { rows } = await query(
    `SELECT
       v.id,
       v.registration_number,
       v.chassis_number,
       v.vehicle_type,
       v.make,
       v.model,
       v.model_year,
       v.fuel_type,
       v.tank_capacity_litres,
       v.expected_km_per_litre_min,
       v.expected_km_per_litre_max,
       v.current_odometer_km,
       v.odometer_status,
       v.assigned_driver_id,
       u.full_name AS assigned_driver_name,
       v.assigned_department_id,
       d.name AS assigned_department_name,
       v.next_service_due_date,
       v.next_service_due_km,
       v.insurance_expiry_date,
       v.roadworthiness_expiry_date,
       v.created_at,
       v.updated_at
     FROM public.vehicles v
     LEFT JOIN public.users u ON u.id = v.assigned_driver_id AND u.archived_at IS NULL
     LEFT JOIN public.departments d ON d.id = v.assigned_department_id AND d.archived_at IS NULL
     WHERE v.archived_at IS NULL ${scopeSql}
     ORDER BY v.registration_number ASC`,
    params
  );

  return NextResponse.json({ vehicles: rows });
}

export async function POST(request: Request) {
  const authResult = await requireRole(ADMIN_MANAGER_ROLES);
  if (!authResult.ok) return authResult.response;

  const body = await request.json().catch(() => null);
  const registrationNumber = nonEmptyString(body?.registration_number)?.toUpperCase() ?? null;
  const chassisNumber = nonEmptyString(body?.chassis_number)?.toUpperCase() ?? null;
  const vehicleType = nonEmptyString(body?.vehicle_type);
  const make = nonEmptyString(body?.make);
  const model = nonEmptyString(body?.model);
  const modelYear = optionalNumber(body?.model_year);
  const fuelType = nonEmptyString(body?.fuel_type);
  const tankCapacity = optionalNumber(body?.tank_capacity_litres);
  const kmPerLMin = optionalNumber(body?.expected_km_per_litre_min);
  const kmPerLMax = optionalNumber(body?.expected_km_per_litre_max);
  const currentOdometer = optionalNumber(body?.current_odometer_km) ?? 0;
  const odometerStatus = nonEmptyString(body?.odometer_status) ?? "working";
  const assignedDriverId = optionalString(body?.assigned_driver_id);
  const assignedDepartmentId = optionalString(body?.assigned_department_id);
  const nextServiceDueDate = optionalDateString(body?.next_service_due_date);
  const nextServiceDueKm = optionalNumber(body?.next_service_due_km);
  const insuranceExpiryDate = optionalDateString(body?.insurance_expiry_date);
  const roadworthinessExpiryDate = optionalDateString(body?.roadworthiness_expiry_date);

  if (
    !registrationNumber ||
    !chassisNumber ||
    !vehicleType ||
    !VEHICLE_TYPES.has(vehicleType) ||
    !make ||
    !model ||
    modelYear === null ||
    modelYear < 1980 ||
    modelYear > 2100 ||
    !fuelType ||
    !FUEL_TYPES.has(fuelType) ||
    tankCapacity === null ||
    tankCapacity <= 0 ||
    currentOdometer < 0 ||
    !ODOMETER_STATUSES.has(odometerStatus) ||
    (kmPerLMin !== null && kmPerLMin <= 0) ||
    (kmPerLMin !== null && kmPerLMax !== null && kmPerLMax < kmPerLMin) ||
    (assignedDriverId && !isUuid(assignedDriverId)) ||
    (assignedDepartmentId && !isUuid(assignedDepartmentId))
  ) {
    return NextResponse.json({ error: "Invalid or missing vehicle fields." }, { status: 400 });
  }

  try {
    const created = await withTransaction(async (client) => {
      const { rows } = await client.query(
        `INSERT INTO public.vehicles (
           registration_number, chassis_number, vehicle_type, make, model, model_year,
           fuel_type, tank_capacity_litres, expected_km_per_litre_min, expected_km_per_litre_max,
           current_odometer_km, odometer_status, assigned_driver_id, assigned_department_id,
           next_service_due_date, next_service_due_km, insurance_expiry_date, roadworthiness_expiry_date
         )
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
         RETURNING *`,
        [
          registrationNumber,
          chassisNumber,
          vehicleType,
          make,
          model,
          Math.trunc(modelYear),
          fuelType,
          tankCapacity,
          kmPerLMin,
          kmPerLMax,
          currentOdometer,
          odometerStatus,
          assignedDriverId,
          assignedDepartmentId,
          nextServiceDueDate,
          nextServiceDueKm,
          insuranceExpiryDate,
          roadworthinessExpiryDate,
        ]
      );

      await recordAuditLog(
        {
          actorId: authResult.user.id,
          actorRole: authResult.user.role,
          action: "CREATE",
          entityType: "vehicle",
          entityId: rows[0].id,
          afterData: rows[0],
          request,
        },
        client
      );
      return rows[0];
    });

    return NextResponse.json({ vehicle: created }, { status: 201 });
  } catch (err) {
    if (isPgUniqueViolation(err)) {
      return NextResponse.json(
        { error: "A vehicle with that registration number or chassis number already exists." },
        { status: 409 }
      );
    }
    if (isPgForeignKeyViolation(err)) {
      return NextResponse.json({ error: "Assigned driver or department was not found." }, { status: 400 });
    }
    throw err;
  }
}
