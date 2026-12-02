import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { mapSavedJob } from "@/lib/server/mappers";

export const runtime = "nodejs";

// GET /api/jobs/saved
// Get all saved jobs for a specific user
export async function GET(req: NextRequest) {
  try {
    const userId = req.nextUrl.searchParams.get("userId");
    if (!userId) {
      return NextResponse.json({ error: "userId query param is required" }, { status: 400 });
    }

    const { data: savedJobs, error } = await supabase
      .from("saved_jobs")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json((savedJobs || []).map(mapSavedJob));
  } catch (err: any) {
    console.error("[JobsRoute] Fetch saved failed:", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
