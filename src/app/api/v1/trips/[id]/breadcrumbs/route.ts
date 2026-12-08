import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/rbac";
import { appendBreadcrumbs, DomainError } from "@/lib/driver-logic";
import type { BreadcrumbPoint } from "@/lib/geo";
import { isUuid } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const authResult = await requireAuthUser();
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  if (!isUuid(id)) {
    return NextResponse.json({ error: "Invalid trip id." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const rawPoints = Array.isArray(body?.points) ? body.points : [];
  if (rawPoints.length === 0 || rawPoints.length > 200) {
    return NextResponse.json({ error: "points array must contain between 1 and 200 items." }, { status: 400 });
  }

  const points: BreadcrumbPoint[] = rawPoints.map((p: Record<string, unknown>) => ({
    latitude: Number(p?.latitude),
    longitude: Number(p?.longitude),
    accuracy_meters: p?.accuracy_meters !== undefined && p?.accuracy_meters !== null ? Number(p.accuracy_meters) : null,
    speed_mps: p?.speed_mps !== undefined && p?.speed_mps !== null ? Number(p.speed_mps) : null,
    recorded_at: typeof p?.recorded_at === "string" ? p.recorded_at : new Date().toISOString(),
  }));

  try {
    const result = await appendBreadcrumbs({ user: authResult.user, tripId: id, points });
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
