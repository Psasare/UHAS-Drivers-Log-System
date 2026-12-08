import { NextResponse } from "next/server";
import { ADMIN_MANAGER_ROLES, requireRole } from "@/lib/auth/rbac";
import { DomainError } from "@/lib/driver-logic";
import { reviewFuelEntry } from "@/lib/fuel-logic";
import { isUuid, optionalString } from "@/lib/validation";

export const dynamic = "force-dynamic";

const DECISIONS = new Set(["approved", "needs_correction", "rejected"]);

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const authResult = await requireRole(ADMIN_MANAGER_ROLES);
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  if (!isUuid(id)) {
    return NextResponse.json({ error: "Invalid fuel entry id." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const decision = body?.decision;
  if (typeof decision !== "string" || !DECISIONS.has(decision)) {
    return NextResponse.json(
      { error: "decision must be 'approved', 'needs_correction', or 'rejected'." },
      { status: 400 }
    );
  }

  try {
    const updated = await reviewFuelEntry({
      reviewer: authResult.user,
      fuelId: id,
      decision: decision as "approved" | "needs_correction" | "rejected",
      reviewNote: optionalString(body?.review_note),
      request,
    });
    return NextResponse.json({ fuel_entry: updated });
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
