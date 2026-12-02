import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { mapSavedJob } from "@/lib/server/mappers";
import { getAuthUserId } from "@/lib/server/auth";

export const runtime = "nodejs";

// GET /api/jobs/saved
// Get all saved jobs for a specific user
export async function GET(req: NextRequest) {
  const authUserId = await getAuthUserId(req);
  if (!authUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { data: savedJobs, error } = await supabase
      .from("saved_jobs")
      .select("*")
      .eq("user_id", authUserId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json((savedJobs || []).map(mapSavedJob));
  } catch (err) {
    console.error("[JobsRoute] Fetch saved failed");
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
