import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { mapRoadmap } from "@/lib/server/mappers";

export const runtime = "nodejs";

// GET /api/roadmaps/:id — single roadmap by id
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { data: roadmap, error } = await supabase
      .from("career_roadmaps")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    if (!roadmap) return NextResponse.json({ error: "Roadmap not found" }, { status: 404 });
    return NextResponse.json(mapRoadmap(roadmap));
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
