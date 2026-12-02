import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { sessionToDb } from "@/lib/server/interviews";
import { getAuthUserId } from "@/lib/server/auth";

export const runtime = "nodejs";

// POST /api/interviews/cheat-report
export async function POST(req: NextRequest) {
  const authUserId = await getAuthUserId(req);
  if (!authUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { ...rest } = await req.json();
    const dbRow = sessionToDb({
      userId: authUserId,
      ...rest,
      status: "cheated",
      cheatPenalty: 100,
      completedAt: new Date().toISOString(),
    });
    const { error } = await supabase.from("interview_sessions").insert(dbRow);
    if (error) throw error;
    return NextResponse.json(
      {
        message: "Cheating reported and session terminated",
        penaltyApplied: 100,
        newBalance: 0,
        status: "cheated",
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
