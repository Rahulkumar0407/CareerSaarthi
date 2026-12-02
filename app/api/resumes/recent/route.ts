import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export const runtime = "nodejs";

// GET /api/resumes/recent — must be resolved before /:id (separate route file)
export async function GET(req: NextRequest) {
  try {
    const userId = req.nextUrl.searchParams.get("userId");
    const limitParam = req.nextUrl.searchParams.get("limit");
    const limit = limitParam === null ? 3 : limitParam;
    if (!userId) return NextResponse.json({ error: "userId query param required" }, { status: 400 });
    const { data: resumes, error } = await supabase
      .from("resumes")
      .select("id, title, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(parseInt(String(limit)));
    if (error) throw error;
    return NextResponse.json(resumes.map((r: any) => ({ ...r, _id: r.id, createdAt: r.created_at })));
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
