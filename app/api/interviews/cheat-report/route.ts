import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { sessionToDb } from "@/lib/server/interviews";

export const runtime = "nodejs";

// POST /api/interviews/cheat-report
export async function POST(req: NextRequest) {
  try {
    const { userId, ...rest } = await req.json();
    if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });
    const dbRow = sessionToDb({
      userId,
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
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
