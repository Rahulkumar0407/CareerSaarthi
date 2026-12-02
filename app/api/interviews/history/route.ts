import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { sessionFromDb, HISTORY_COLUMNS } from "@/lib/server/interviews";

export const runtime = "nodejs";

// GET /api/interviews/history
export async function GET(req: NextRequest) {
  try {
    const userId = req.nextUrl.searchParams.get("userId");
    const limitParam = req.nextUrl.searchParams.get("limit");
    const pageParam = req.nextUrl.searchParams.get("page");
    const type = req.nextUrl.searchParams.get("type");
    const limit = limitParam === null ? 10 : limitParam;
    const page = pageParam === null ? 1 : pageParam;
    if (!userId) return NextResponse.json({ error: "userId query param required" }, { status: 400 });

    const from = (parseInt(String(page)) - 1) * parseInt(String(limit));
    const to = from + parseInt(String(limit)) - 1;

    let query = supabase
      .from("interview_sessions")
      .select(HISTORY_COLUMNS, { count: "exact" })
      .eq("user_id", userId)
      .order("completed_at", { ascending: false })
      .range(from, to);

    if (type) query = query.eq("interview_type", type);

    const { data: interviews, count, error } = await query;
    if (error) throw error;

    return NextResponse.json({
      interviews: interviews.map(sessionFromDb),
      total: count,
      page: parseInt(String(page)),
      totalPages: Math.ceil(count / parseInt(String(limit))),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
