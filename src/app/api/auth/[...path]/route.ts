import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";

const handlers = auth.handler();

type AuthRouteContext = {
  params: Promise<{ path: string[] }>;
};

function isSignUpBlocked(pathSegments: string[]): boolean {
  const first = (pathSegments[0] || "").toLowerCase();
  const joined = pathSegments.join("/").toLowerCase();
  return first === "sign-up" || joined.includes("sign-up");
}

function blockedResponse() {
  return NextResponse.json(
    {
      error: "Public account registration is disabled. Only a UHAS administrator can assign new user accounts.",
      message: "Public account registration is disabled. Only a UHAS administrator can assign new user accounts.",
    },
    { status: 403 }
  );
}

export async function GET(request: Request, context: AuthRouteContext) {
  const { path } = await context.params;
  if (isSignUpBlocked(path)) return blockedResponse();
  return handlers.GET(request, context);
}

export async function POST(request: Request, context: AuthRouteContext) {
  const { path } = await context.params;
  if (isSignUpBlocked(path)) return blockedResponse();
  return handlers.POST(request, context);
}

export async function PUT(request: Request, context: AuthRouteContext) {
  const { path } = await context.params;
  if (isSignUpBlocked(path)) return blockedResponse();
  return handlers.PUT(request, context);
}

export async function PATCH(request: Request, context: AuthRouteContext) {
  const { path } = await context.params;
  if (isSignUpBlocked(path)) return blockedResponse();
  return handlers.PATCH(request, context);
}

export async function DELETE(request: Request, context: AuthRouteContext) {
  const { path } = await context.params;
  if (isSignUpBlocked(path)) return blockedResponse();
  return handlers.DELETE(request, context);
}
