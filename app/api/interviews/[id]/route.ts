import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { sessionFromDb } from "@/lib/server/interviews";
import { getAuthUserId } from "@/lib/server/auth";

export const runtime = "nodejs";

// PUT /api/interviews/:id — update a session (e.g. feedback, status)
export async function PUT(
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
      .from("interview_sessions")
      .select("user_id")
      .eq("id", id)
      .maybeSingle();
    if (fetchErr) throw fetchErr;
    if (!existing || existing.user_id !== authUserId) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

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
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
