import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { mapProfile } from "@/lib/server/mappers";
import { getAuthUserId } from "@/lib/server/auth";

export const runtime = "nodejs";

// GET /api/profiles/:userId
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const authUserId = await getAuthUserId(req);
  if (!authUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { userId } = await params;
    if (userId !== authUserId) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();
    if (error) throw error;
    if (!profile) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(mapProfile(profile));
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
