import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { mapRoadmap } from "@/lib/server/mappers";
import { getAuthUserId } from "@/lib/server/auth";

export const runtime = "nodejs";

// GET /api/roadmaps — history list (id, career_goal, createdAt)
export async function GET(req: NextRequest) {
  const authUserId = await getAuthUserId(req);
  if (!authUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { data: roadmaps, error } = await supabase
      .from("career_roadmaps")
      .select("id, career_goal, created_at")
      .eq("user_id", authUserId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json(
      roadmaps.map((r: any) => ({
        _id: r.id,
        id: r.id,
        career_goal: r.career_goal,
        createdAt: r.created_at,
      }))
    );
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// POST /api/roadmaps — create a roadmap
export async function POST(req: NextRequest) {
  const authUserId = await getAuthUserId(req);
  if (!authUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const { _id, __v, id, user_id, created_at, updated_at, ...rest } = body;
    const { data: roadmap, error } = await supabase
      .from("career_roadmaps")
      .insert({ user_id: authUserId, ...rest })
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json(mapRoadmap(roadmap), { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
