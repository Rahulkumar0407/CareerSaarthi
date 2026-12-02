import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { mapSavedJob } from "@/lib/server/mappers";
import { getAuthUserId } from "@/lib/server/auth";

export const runtime = "nodejs";

// POST /api/jobs/save
// Save a job listing
export async function POST(req: NextRequest) {
  const authUserId = await getAuthUserId(req);
  if (!authUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { job } = await req.json();
    if (!job) {
      return NextResponse.json({ error: "job details are required" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("saved_jobs")
      .upsert(
        {
          user_id: authUserId,
          job_id: job.id.toString(), // Ensure ID is mapped as string
          job_title: job.title,
          company_name: job.company,
          location: job.location,
          job_url: job.job_url || job.url, // Handle both standard key properties
          description: job.description,
        },
        { onConflict: "user_id,job_id" }
      )
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(mapSavedJob(data));
  } catch (err) {
    console.error("[JobsRoute] Save job failed");
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
