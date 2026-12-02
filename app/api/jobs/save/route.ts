import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { mapSavedJob } from "@/lib/server/mappers";

export const runtime = "nodejs";

// POST /api/jobs/save
// Save a job listing
export async function POST(req: NextRequest) {
  try {
    const { userId, job } = await req.json();
    if (!userId || !job) {
      return NextResponse.json({ error: "userId and job details are required" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("saved_jobs")
      .upsert(
        {
          user_id: userId,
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
  } catch (err: any) {
    console.error("[JobsRoute] Save job failed:", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
