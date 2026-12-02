import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { mapResume } from "@/lib/server/mappers";
import { getAuthUserId } from "@/lib/server/auth";

export const runtime = "nodejs";

// GET /api/resumes — all resumes for a user
export async function GET(req: NextRequest) {
  const authUserId = await getAuthUserId(req);
  if (!authUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { data: resumes, error } = await supabase
      .from("resumes")
      .select("*")
      .eq("user_id", authUserId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json(resumes.map(mapResume));
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// POST /api/resumes — create a resume
export async function POST(req: NextRequest) {
  const authUserId = await getAuthUserId(req);
  if (!authUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { _id, __v, id, user_id, created_at, updated_at, ...rest } = await req.json();
    const { data: resume, error } = await supabase
      .from("resumes")
      .insert({ user_id: authUserId, ...rest })
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json(mapResume(resume), { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
