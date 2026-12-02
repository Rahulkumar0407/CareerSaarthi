import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { sessionToDb, sessionFromDb } from "@/lib/server/interviews";

export const runtime = "nodejs";

// POST /api/interviews — save a completed session
export async function POST(req: NextRequest) {
  try {
    const { userId, ...rest } = await req.json();
    if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });
    const dbRow = sessionToDb({ userId, ...rest });
    const { data: session, error } = await supabase
      .from("interview_sessions")
      .insert(dbRow)
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json(sessionFromDb(session), { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
