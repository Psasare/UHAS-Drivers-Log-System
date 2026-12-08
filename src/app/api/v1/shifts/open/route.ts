import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAuthUser } from "@/lib/auth/rbac";

export const dynamic = "force-dynamic";

export async function GET() {
  const authResult = await requireAuthUser();
  if (!authResult.ok) return authResult.response;

  const today = new Date().toISOString().slice(0, 10);
  const { rows } = await query(
    `SELECT
       s.id,
       s.vehicle_id,
       v.registration_number AS vehicle_registration,
       s.work_date::text,
       s.opening_odometer_km::text,
       s.status,
       s.has_checklist_problem,
       s.client_checked_in_at::text
     FROM public.daily_shifts s
     JOIN public.vehicles v ON v.id = s.vehicle_id
     WHERE s.driver_id = $1 AND s.status = 'open' AND s.archived_at IS NULL
     LIMIT 1`,
    [authResult.user.id]
  );

  const shift = rows[0] ? { ...rows[0], is_from_prior_day: rows[0].work_date < today } : null;
  return NextResponse.json({ shift });
}
