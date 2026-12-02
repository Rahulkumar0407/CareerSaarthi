import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export const runtime = "nodejs";

// DELETE /api/jobs/saved/:id
// Unsave/delete a saved job
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const { error } = await supabase.from("saved_jobs").delete().eq("id", id);

    if (error) throw error;

    return NextResponse.json({ success: true, message: "Job unsaved successfully" });
  } catch (err: any) {
    console.error("[JobsRoute] Unsave job failed:", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
