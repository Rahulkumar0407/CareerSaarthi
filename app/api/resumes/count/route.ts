import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { getAuthUserId } from "@/lib/server/auth";

export const runtime = "nodejs";

// GET /api/resumes/count — must be resolved before /:id (separate route file)
export async function GET(req: NextRequest) {
  const authUserId = await getAuthUserId(req);
  if (!authUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { count, error } = await supabase
      .from("resumes")
      .select("*", { count: "exact", head: true })
      .eq("user_id", authUserId);
    if (error) throw error;
    return NextResponse.json({ count });
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
