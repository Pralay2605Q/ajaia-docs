import { NextRequest, NextResponse } from "next/server";
import {
  deleteDocument,
  getDocumentForUser,
  getUserById,
  updateDocument,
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
  const doc = getDocumentForUser(id, user.id);
  if (!doc) {
    return NextResponse.json({ error: "Document not found or access denied" }, { status: 404 });
  }

  return NextResponse.json({ document: doc });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const user = getUserById(request.headers.get("x-user-id")?.trim() ?? "");
  if (!user) {
    return NextResponse.json({ error: "Valid x-user-id header is required" }, { status: 401 });
  }

  let body: { title?: unknown; content?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const updates: { title?: string; content?: string } = {};
  if (typeof body.title === "string") updates.title = body.title;
  if (typeof body.content === "string") updates.content = body.content;

  if (updates.title === undefined && updates.content === undefined) {
    return NextResponse.json({ error: "Provide title or content" }, { status: 400 });
  }

  const { id } = await context.params;
  const result = updateDocument(id, user.id, updates);

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ document: result.document });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const user = getUserById(request.headers.get("x-user-id")?.trim() ?? "");
  if (!user) {
    return NextResponse.json({ error: "Valid x-user-id header is required" }, { status: 401 });
  }

  const { id } = await context.params;
  const result = deleteDocument(id, user.id);

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ deleted: true });
}
