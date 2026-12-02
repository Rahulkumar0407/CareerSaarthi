import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { mapResume } from "@/lib/server/mappers";

export const runtime = "nodejs";

// GET /api/resumes — all resumes for a user
export async function GET(req: NextRequest) {
  try {
    const userId = req.nextUrl.searchParams.get("userId");
    if (!userId) return NextResponse.json({ error: "userId query param required" }, { status: 400 });
    const { data: resumes, error } = await supabase
      .from("resumes")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json(resumes.map(mapResume));
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/resumes — create a resume
export async function POST(req: NextRequest) {
  try {
    const { userId, _id, __v, id, user_id, created_at, updated_at, ...rest } = await req.json();
    if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });
    const { data: resume, error } = await supabase
      .from("resumes")
      .insert({ user_id: userId, ...rest })
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json(mapResume(resume), { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
