import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { ADMIN_VIEW_ROLES, requireRole } from "@/lib/auth/rbac";

export const dynamic = "force-dynamic";

export interface TrackedTripBreadcrumb {
  lat: number;
  lng: number;
  accuracy_meters: number | null;
  recorded_at: string;
}

export interface TrackedTripRow {
  id: string;
  vehicle_id: string;
  vehicle_registration: string;
  vehicle_make: string;
  vehicle_model: string;
  driver_id: string;
  driver_name: string;
  department_id: string;
  department_name: string;
  purpose: string;
  start_place_name: string;
  end_place_name: string | null;
  start_lat: number | null;
  start_lng: number | null;
  end_lat: number | null;
  end_lng: number | null;
  start_odometer_km: string;
  end_odometer_km: string | null;
  official_distance_km: string | null;
  gps_checkpoint_distance_km: string | null;
  gps_breadcrumb_distance_km: string | null;
  status: string;
  client_started_at: string;
  client_ended_at: string | null;
  breadcrumbs: TrackedTripBreadcrumb[];
}

export async function GET(request: Request) {
  const authResult = await requireRole(ADMIN_VIEW_ROLES);
  if (!authResult.ok) return authResult.response;

  const { user } = authResult;
  const { searchParams } = new URL(request.url);
  const statusFilter = searchParams.get("status") || "all";
  const limitRaw = Number(searchParams.get("limit") || "40");
  const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(Math.round(limitRaw), 1), 100) : 40;

  const params: unknown[] = [];
  const clauses: string[] = ["t.archived_at IS NULL"];

  if (user.role === "department_head") {
    if (!user.department_id) {
      return NextResponse.json({ locations: [], trips: [] });
    }
    params.push(user.department_id);
    clauses.push(`t.department_id_snapshot = $${params.length}`);
  }

  if (statusFilter === "in_progress" || statusFilter === "completed") {
    params.push(statusFilter);
    clauses.push(`t.status = $${params.length}`);
  }

  params.push(limit);

  const [locationsRes, tripsRes] = await Promise.all([
    query<{
      id: string;
      name: string;
      category: string;
      latitude: number;
      longitude: number;
      radius_meters: number;
    }>(
      `SELECT id, name, category, latitude, longitude, radius_meters
       FROM public.uhas_locations
       WHERE is_active = TRUE AND archived_at IS NULL
       ORDER BY name ASC`
    ),
    query<Omit<TrackedTripRow, "breadcrumbs">>(
      `SELECT
         t.id,
         t.vehicle_id,
         v.registration_number AS vehicle_registration,
         v.make AS vehicle_make,
         v.model AS vehicle_model,
         t.driver_id,
         u.full_name AS driver_name,
         t.department_id_snapshot AS department_id,
         d.name AS department_name,
         t.purpose,
         t.start_place_name,
         t.end_place_name,
         t.start_lat,
         t.start_lng,
         t.end_lat,
         t.end_lng,
         t.start_odometer_km::text,
         t.end_odometer_km::text,
         t.official_distance_km::text,
         t.gps_checkpoint_distance_km::text,
         t.gps_breadcrumb_distance_km::text,
         t.status,
         t.client_started_at::text,
         t.client_ended_at::text
       FROM public.trips t
       JOIN public.vehicles v ON v.id = t.vehicle_id
       JOIN public.users u ON u.id = t.driver_id
       JOIN public.departments d ON d.id = t.department_id_snapshot
       WHERE ${clauses.join(" AND ")}
       ORDER BY (t.status = 'in_progress') DESC, t.client_started_at DESC
       LIMIT $${params.length}`,
      params
    ),
  ]);

  const tripIds = tripsRes.rows.map((r) => r.id);
  const breadcrumbsByTrip = new Map<string, TrackedTripBreadcrumb[]>();

  if (tripIds.length > 0) {
    const bcRes = await query<{
      trip_id: string;
      latitude: number;
      longitude: number;
      accuracy_meters: number | null;
      recorded_at: string;
    }>(
      `SELECT trip_id, latitude, longitude, accuracy_meters, recorded_at::text
       FROM public.trip_breadcrumbs
       WHERE trip_id = ANY($1::uuid[])
       ORDER BY recorded_at ASC`,
      [tripIds]
    );
    for (const row of bcRes.rows) {
      const list = breadcrumbsByTrip.get(row.trip_id) ?? [];
      list.push({
        lat: Number(row.latitude),
        lng: Number(row.longitude),
        accuracy_meters: row.accuracy_meters,
        recorded_at: row.recorded_at,
      });
      breadcrumbsByTrip.set(row.trip_id, list);
    }
  }

  const trips: TrackedTripRow[] = tripsRes.rows.map((t) => ({
    ...t,
    start_lat: t.start_lat !== null ? Number(t.start_lat) : null,
    start_lng: t.start_lng !== null ? Number(t.start_lng) : null,
    end_lat: t.end_lat !== null ? Number(t.end_lat) : null,
    end_lng: t.end_lng !== null ? Number(t.end_lng) : null,
    breadcrumbs: breadcrumbsByTrip.get(t.id) ?? [],
  }));

  return NextResponse.json({
    locations: locationsRes.rows,
    trips,
  });
}
