import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { sessionToDb, sessionFromDb } from "@/lib/server/interviews";
import { getAuthUserId } from "@/lib/server/auth";

export const runtime = "nodejs";

// POST /api/interviews — save a completed session
export async function POST(req: NextRequest) {
  const authUserId = await getAuthUserId(req);
  if (!authUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { ...rest } = await req.json();
    const dbRow = sessionToDb({ userId: authUserId, ...rest });
    const { data: session, error } = await supabase
      .from("interview_sessions")
      .insert(dbRow)
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json(sessionFromDb(session), { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
