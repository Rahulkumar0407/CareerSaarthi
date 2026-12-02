import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { mapProfile } from "@/lib/server/mappers";

export const runtime = "nodejs";

// GET /api/profiles/:userId
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params;
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();
    if (error) throw error;
    if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    return NextResponse.json(mapProfile(profile));
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
