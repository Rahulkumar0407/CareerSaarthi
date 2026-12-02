import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { getAuthUserId } from "@/lib/server/auth";

export const runtime = "nodejs";

// DELETE /api/jobs/saved/:id
// Unsave/delete a saved job
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authUserId = await getAuthUserId(req);
  if (!authUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { id } = await params;

    const { data: existing, error: fetchErr } = await supabase
      .from("saved_jobs")
      .select("user_id")
      .eq("id", id)
      .maybeSingle();
    if (fetchErr) throw fetchErr;
    if (!existing || existing.user_id !== authUserId) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const { error } = await supabase.from("saved_jobs").delete().eq("id", id).eq("user_id", authUserId);

    if (error) throw error;

    return NextResponse.json({ success: true, message: "Job unsaved successfully" });
  } catch (err) {
    console.error("[JobsRoute] Unsave job failed");
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
