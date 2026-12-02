import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { getAuthUserId } from "@/lib/server/auth";

export const runtime = "nodejs";

// GET /api/resumes/recent — must be resolved before /:id (separate route file)
export async function GET(req: NextRequest) {
  const authUserId = await getAuthUserId(req);
  if (!authUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const limitParam = req.nextUrl.searchParams.get("limit");
    const limit = limitParam === null ? 3 : limitParam;
    const { data: resumes, error } = await supabase
      .from("resumes")
      .select("id, title, created_at")
      .eq("user_id", authUserId)
      .order("created_at", { ascending: false })
      .limit(parseInt(String(limit)));
    if (error) throw error;
    return NextResponse.json(resumes.map((r: any) => ({ ...r, _id: r.id, createdAt: r.created_at })));
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
