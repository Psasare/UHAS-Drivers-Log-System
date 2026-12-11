export interface LatLngPoint {
  lat: number;
  lng: number;
}

// University of Health and Allied Sciences (Ho / Sokode, Volta Region, Ghana)
export const UHAS_DEFAULT_CENTER: LatLngPoint = {
  lat: 6.6009,
  lng: 0.4832,
};

export function isValidLatLng(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/**
 * Extracts latitude and longitude from pasted coordinates ("6.6009, 0.4832")
 * or Google Maps URLs containing @lat,lng, ?q=lat,lng, ll=lat,lng, or !3dlat!4dlng.
 */
export function parseGoogleMapsInput(raw: string): LatLngPoint | null {
  const text = raw.trim();
  if (!text) return null;

  const patterns: RegExp[] = [
    /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/,
    /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/,
    /[?&](?:q|query|ll|destination|center)=(-?\d+(?:\.\d+)?)(?:%2C|,)\s*(-?\d+(?:\.\d+)?)/i,
    /^(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)$/,
  ];

  for (const regex of patterns) {
    const match = text.match(regex);
    if (!match) continue;
    const lat = Number(match[1]);
    const lng = Number(match[2]);
    if (isValidLatLng(lat, lng)) {
      return {
        lat: Number(lat.toFixed(6)),
        lng: Number(lng.toFixed(6)),
      };
    }
  }
  return null;
}

export function buildGoogleMapsPinUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`;
}

export function buildGoogleMapsRouteUrl(
  origin: LatLngPoint,
  destination?: LatLngPoint | null,
  waypoints: LatLngPoint[] = []
): string {
  if (!destination) {
    return buildGoogleMapsPinUrl(origin.lat, origin.lng);
  }

  const params = new URLSearchParams({
    api: "1",
    origin: `${origin.lat},${origin.lng}`,
    destination: `${destination.lat},${destination.lng}`,
    travelmode: "driving",
  });

  if (waypoints.length > 0) {
    const maxWaypoints = 8;
    const sampled: LatLngPoint[] = [];
    if (waypoints.length <= maxWaypoints) {
      sampled.push(...waypoints);
    } else {
      for (let i = 0; i < maxWaypoints; i++) {
        const idx = Math.floor((i * (waypoints.length - 1)) / (maxWaypoints - 1));
        sampled.push(waypoints[idx]);
      }
    }
    params.set(
      "waypoints",
      sampled.map((pt) => `${pt.lat.toFixed(5)},${pt.lng.toFixed(5)}`).join("|")
    );
  }

  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export function buildGoogleMapsEmbedUrl(
  lat: number,
  lng: number,
  zoom = 15,
  mapType: "m" | "k" = "m"
): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(`${lat},${lng}`)}&t=${mapType}&z=${zoom}&output=embed`;
}
