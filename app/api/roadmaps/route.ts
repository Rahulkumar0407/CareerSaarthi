import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { mapRoadmap } from "@/lib/server/mappers";

export const runtime = "nodejs";

// GET /api/roadmaps — history list (id, career_goal, createdAt)
export async function GET(req: NextRequest) {
  try {
    const userId = req.nextUrl.searchParams.get("userId");
    if (!userId) return NextResponse.json({ error: "userId query param required" }, { status: 400 });
    const { data: roadmaps, error } = await supabase
      .from("career_roadmaps")
      .select("id, career_goal, created_at")
      .eq("user_id", userId)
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
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/roadmaps — create a roadmap
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log("Roadmap creation request received:", body);
    const { userId, _id, __v, id, user_id, created_at, updated_at, ...rest } = body;
    if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });
    const { data: roadmap, error } = await supabase
      .from("career_roadmaps")
      .insert({ user_id: userId, ...rest })
      .select()
      .single();
    if (error) throw error;
    console.log("Roadmap saved successfully");
    return NextResponse.json(mapRoadmap(roadmap), { status: 201 });
  } catch (err: any) {
    console.error("Roadmap creation error:", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
