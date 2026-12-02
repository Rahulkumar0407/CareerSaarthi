import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { mapAnalysis } from "@/lib/server/mappers";
import { getAuthUserId } from "@/lib/server/auth";

export const runtime = "nodejs";

// GET /api/resumes/analyses — must be resolved before /:id (separate route file)
export async function GET(req: NextRequest) {
  const authUserId = await getAuthUserId(req);
  if (!authUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { data: analyses, error } = await supabase
      .from("resume_analyses")
      .select("*")
      .eq("user_id", authUserId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json(analyses.map(mapAnalysis));
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
