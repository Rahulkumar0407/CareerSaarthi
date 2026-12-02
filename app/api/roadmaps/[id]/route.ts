import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { mapRoadmap } from "@/lib/server/mappers";
import { getAuthUserId } from "@/lib/server/auth";

export const runtime = "nodejs";

// GET /api/roadmaps/:id — single roadmap by id
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authUserId = await getAuthUserId(req);
  if (!authUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { id } = await params;
    const { data: roadmap, error } = await supabase
      .from("career_roadmaps")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    if (!roadmap || roadmap.user_id !== authUserId) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(mapRoadmap(roadmap));
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
