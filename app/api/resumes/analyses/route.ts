import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { mapAnalysis } from "@/lib/server/mappers";

export const runtime = "nodejs";

// GET /api/resumes/analyses — must be resolved before /:id (separate route file)
export async function GET(req: NextRequest) {
  try {
    const userId = req.nextUrl.searchParams.get("userId");
    if (!userId) return NextResponse.json({ error: "userId required" }, { status: 400 });
    const { data: analyses, error } = await supabase
      .from("resume_analyses")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json(analyses.map(mapAnalysis));
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
