import { NextRequest, NextResponse } from "next/server";
import { createDocument, getUserById } from "@/lib/documents";
import { parseUploadedTextFile } from "@/lib/file-import";

export async function POST(request: NextRequest) {
  const user = getUserById(request.headers.get("x-user-id")?.trim() ?? "");
  if (!user) {
    return NextResponse.json({ error: "Valid x-user-id header is required" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Please select a file to upload" }, { status: 400 });
  }

  const parsed = parseUploadedTextFile(file.name, await file.text(), file.size);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const doc = createDocument({
    title: parsed.data.title,
    content: parsed.data.htmlContent,
    ownerId: user.id,
  });

  return NextResponse.json({ document: doc }, { status: 201 });
}
