import { NextRequest, NextResponse } from "next/server";
import { createDocument, getUserById, listDocumentsForUser } from "@/lib/documents";

export async function GET(request: NextRequest) {
  const user = getUserById(request.headers.get("x-user-id")?.trim() ?? "");
  if (!user) {
    return NextResponse.json({ error: "Valid x-user-id header is required" }, { status: 401 });
  }

  return NextResponse.json({ documents: listDocumentsForUser(user.id) });
}

export async function POST(request: NextRequest) {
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

  const doc = createDocument({
    title: typeof body.title === "string" ? body.title : "Untitled Document",
    content: typeof body.content === "string" ? body.content : "<p></p>",
    ownerId: user.id,
  });

  return NextResponse.json({ document: doc }, { status: 201 });
}
