import { auth } from "@/lib/auth/server";
import { ADMIN_MANAGER_ROLES } from "@/lib/auth/rbac";
import { query, syncFleetUser } from "@/lib/db";
import { LocationsManager, type LocationItem } from "./locations-manager";

export const dynamic = "force-dynamic";

export default async function AdminLocationsPage() {
  const { data: session } = await auth.getSession();
  const user = await syncFleetUser(session!.user);
  const canManage = ADMIN_MANAGER_ROLES.includes(user.role);

  const { rows } = await query<LocationItem>(
    `SELECT id, name, category, latitude, longitude, radius_meters, is_active
     FROM public.uhas_locations
     WHERE archived_at IS NULL
     ORDER BY is_active DESC, name ASC`
  );

  return <LocationsManager initialLocations={rows} canManage={canManage} />;
}
