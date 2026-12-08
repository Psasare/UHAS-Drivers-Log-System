export interface GeoLocationRecord {
  id: string;
  name: string;
  category: string;
  latitude: number;
  longitude: number;
  radius_meters: number;
}

export interface MatchedLocation {
  locationId: string;
  placeName: string;
  distanceMeters: number;
}

export interface BreadcrumbPoint {
  latitude: number;
  longitude: number;
  accuracy_meters?: number | null;
  speed_mps?: number | null;
  recorded_at: string;
}

const EARTH_RADIUS_METERS = 6_371_000;
const MAX_ACCEPTABLE_ACCURACY_METERS = 50;
const MAX_REALISTIC_SPEED_MPS = 45; // ~162 km/h

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_METERS * c;
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  return Number((haversineMeters(lat1, lng1, lat2, lng2) / 1000).toFixed(2));
}

export function matchUhasLocation(
  latitude: number | null | undefined,
  longitude: number | null | undefined,
  locations: GeoLocationRecord[]
): MatchedLocation | null {
  if (typeof latitude !== "number" || typeof longitude !== "number") return null;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

  let best: MatchedLocation | null = null;
  for (const loc of locations) {
    const dist = haversineMeters(latitude, longitude, loc.latitude, loc.longitude);
    if (dist <= loc.radius_meters && (!best || dist < best.distanceMeters)) {
      best = {
        locationId: loc.id,
        placeName: loc.name,
        distanceMeters: Math.round(dist),
      };
    }
  }
  return best;
}

export function filterBreadcrumbs(points: BreadcrumbPoint[]): BreadcrumbPoint[] {
  return points.filter((p) => {
    if (!Number.isFinite(p.latitude) || !Number.isFinite(p.longitude)) return false;
    if (p.latitude < -90 || p.latitude > 90 || p.longitude < -180 || p.longitude > 180) return false;
    if (typeof p.accuracy_meters === "number" && p.accuracy_meters > MAX_ACCEPTABLE_ACCURACY_METERS) {
      return false;
    }
    return true;
  });
}

export function calculateBreadcrumbDistanceKm(points: BreadcrumbPoint[]): number | null {
  if (points.length < 2) return null;

  const sorted = [...points].sort(
    (a, b) => new Date(a.recorded_at).getTime() - new Date(b.recorded_at).getTime()
  );

  let totalMeters = 0;
  for (let i = 1; i < sorted.length; i += 1) {
    const prev = sorted[i - 1];
    const curr = sorted[i];
    const dist = haversineMeters(prev.latitude, prev.longitude, curr.latitude, curr.longitude);
    const dtSeconds = (new Date(curr.recorded_at).getTime() - new Date(prev.recorded_at).getTime()) / 1000;
    if (dtSeconds > 0 && dist / dtSeconds > MAX_REALISTIC_SPEED_MPS) {
      continue;
    }
    if (dist >= 5) {
      totalMeters += dist;
    }
  }

  return Number((totalMeters / 1000).toFixed(2));
}
