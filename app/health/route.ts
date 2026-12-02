import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    status: "OK",
    database: "Supabase (PostgreSQL)",
    timestamp: new Date(),
  });
}
