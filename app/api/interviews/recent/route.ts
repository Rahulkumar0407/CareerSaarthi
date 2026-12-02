import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export const runtime = "nodejs";

// GET /api/interviews/recent
export async function GET(req: NextRequest) {
  try {
    const userId = req.nextUrl.searchParams.get("userId");
    const limitParam = req.nextUrl.searchParams.get("limit");
    const limit = limitParam === null ? 3 : limitParam;
    if (!userId) return NextResponse.json({ error: "userId query param required" }, { status: 400 });
    const { data: sessions, error } = await supabase
      .from("interview_sessions")
      .select("id, interview_type, custom_role, created_at, completed_at, overall_score")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(parseInt(String(limit)));
    if (error) throw error;
    return NextResponse.json(
      sessions.map((s: any) => ({
        _id: s.id,
        id: s.id,
        interviewType: s.interview_type,
        customRole: s.custom_role,
        createdAt: s.created_at,
        completedAt: s.completed_at,
        overallScore: s.overall_score,
      }))
    );
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
