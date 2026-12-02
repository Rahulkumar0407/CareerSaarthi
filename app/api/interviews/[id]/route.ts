import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { sessionFromDb } from "@/lib/server/interviews";

export const runtime = "nodejs";

// PUT /api/interviews/:id — update a session (e.g. feedback, status)
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { status, feedback, transcript } = await req.json();

    const updates: Record<string, any> = {};
    if (status !== undefined) {
      updates.status = status.replace("-", "_");
    }
    if (feedback !== undefined) updates.feedback = feedback;
    if (transcript !== undefined) updates.transcript = transcript;
    updates.completed_at = new Date().toISOString();

    const { data: session, error } = await supabase
      .from("interview_sessions")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(sessionFromDb(session));
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
