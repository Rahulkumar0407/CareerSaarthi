import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { sessionFromDb, HISTORY_COLUMNS } from "@/lib/server/interviews";
import { getAuthUserId } from "@/lib/server/auth";

export const runtime = "nodejs";

// GET /api/interviews/history
export async function GET(req: NextRequest) {
  const authUserId = await getAuthUserId(req);
  if (!authUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const limitParam = req.nextUrl.searchParams.get("limit");
    const pageParam = req.nextUrl.searchParams.get("page");
    const type = req.nextUrl.searchParams.get("type");
    const limit = limitParam === null ? 10 : limitParam;
    const page = pageParam === null ? 1 : pageParam;

    const from = (parseInt(String(page)) - 1) * parseInt(String(limit));
    const to = from + parseInt(String(limit)) - 1;

    let query = supabase
      .from("interview_sessions")
      .select(HISTORY_COLUMNS, { count: "exact" })
      .eq("user_id", authUserId)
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
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
