import { NextResponse } from "next/server";
import { ADMIN_MANAGER_ROLES, requireAuthUser } from "@/lib/auth/rbac";
import { getPrivateMedia, parseMediaKey } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ key: string[] }> }) {
  const authResult = await requireAuthUser();
  if (!authResult.ok) return authResult.response;

  const { key: segments } = await context.params;
  const objectKey = Array.isArray(segments) ? segments.join("/") : "";
  const parsed = parseMediaKey(objectKey);
  if (!parsed) {
    return NextResponse.json({ error: "Invalid media key." }, { status: 400 });
  }

  // Per Act 843 privacy rules: only Fleet Officer, IT Admin, or owning Driver may view private photos/receipts
  const isAdmin = ADMIN_MANAGER_ROLES.includes(authResult.user.role);
  const isOwner = authResult.user.id === parsed.ownerUserId;
  if (!isAdmin && !isOwner) {
    return NextResponse.json({ error: "Forbidden: you do not have permission to view this file." }, { status: 403 });
  }

  const media = await getPrivateMedia(objectKey);
  if (!media) {
    return NextResponse.json({ error: "Media file not found." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(media.buffer), {
    status: 200,
    headers: {
      "Content-Type": media.mimeType,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
