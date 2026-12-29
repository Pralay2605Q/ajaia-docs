import { NextResponse } from "next/server";
import { listUsers } from "@/lib/documents";

export async function GET() {
  const users = listUsers();
  return NextResponse.json({ users });
}
