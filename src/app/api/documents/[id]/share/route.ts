import { NextRequest, NextResponse } from "next/server";
import {
  getUserById,
  listSharesForDocument,
  revokeShare,
  shareDocument,
} from "@/lib/documents";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const user = getUserById(request.headers.get("x-user-id")?.trim() ?? "");
  if (!user) {
    return NextResponse.json({ error: "Valid x-user-id header is required" }, { status: 401 });
  }

  const { id } = await context.params;
  const result = listSharesForDocument(id, user.id);

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ shares: result.shares });
}

export async function POST(request: NextRequest, context: RouteContext) {
  const user = getUserById(request.headers.get("x-user-id")?.trim() ?? "");
  if (!user) {
    return NextResponse.json({ error: "Valid x-user-id header is required" }, { status: 401 });
  }

  let body: { userId?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (typeof body.userId !== "string" || !body.userId.trim()) {
    return NextResponse.json({ error: "Target userId is required" }, { status: 400 });
  }

  const { id } = await context.params;
  const result = shareDocument(id, user.id, body.userId.trim());

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ shares: result.shares });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const user = getUserById(request.headers.get("x-user-id")?.trim() ?? "");
  if (!user) {
    return NextResponse.json({ error: "Valid x-user-id header is required" }, { status: 401 });
  }

  const targetUserId = request.nextUrl.searchParams.get("userId")?.trim();
  if (!targetUserId) {
    return NextResponse.json({ error: "userId query param is required" }, { status: 400 });
  }

  const { id } = await context.params;
  const result = revokeShare(id, user.id, targetUserId);

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ shares: result.shares });
}
