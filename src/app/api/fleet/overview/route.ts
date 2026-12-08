import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { query, syncFleetUser } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const fleetUser = await syncFleetUser(session.user);

  const [countsResult, locationsResult, departmentsResult] = await Promise.all([
    query<{
      vehicles: string;
      drivers: string;
      shifts: string;
      trips: string;
      fuel_entries: string;
    }>(
      `SELECT
         (SELECT COUNT(*)::text FROM public.vehicles WHERE archived_at IS NULL) AS vehicles,
         (SELECT COUNT(*)::text FROM public.users WHERE role = 'driver' AND archived_at IS NULL) AS drivers,
         (SELECT COUNT(*)::text FROM public.daily_shifts WHERE archived_at IS NULL) AS shifts,
         (SELECT COUNT(*)::text FROM public.trips WHERE archived_at IS NULL) AS trips,
         (SELECT COUNT(*)::text FROM public.fuel_entries WHERE archived_at IS NULL) AS fuel_entries`
    ),
    query<{ id: string; name: string; category: string }>(
      `SELECT id, name, category
       FROM public.uhas_locations
       WHERE is_active = TRUE AND archived_at IS NULL
       ORDER BY name ASC`
    ),
    query<{ id: string; name: string; org_type: string; code: string | null }>(
      `SELECT id, name, org_type, code
       FROM public.departments
       WHERE archived_at IS NULL
       ORDER BY name ASC`
    ),
  ]);

  return NextResponse.json({
    user: {
      authId: session.user.id,
      email: session.user.email,
      name: session.user.name,
      fleetProfile: fleetUser,
    },
    counts: countsResult.rows[0],
    locations: locationsResult.rows,
    departments: departmentsResult.rows,
  });
}
