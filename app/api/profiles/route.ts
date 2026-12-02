import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { mapProfile } from "@/lib/server/mappers";
import { getAuthUserId } from "@/lib/server/auth";

export const runtime = "nodejs";

// POST /api/profiles — upsert
export async function POST(req: NextRequest) {
  const authUserId = await getAuthUserId(req);
  if (!authUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const {
      _id,
      __v,
      id,
      user_id,
      created_at,
      updated_at,
      ...profileFields
    } = await req.json();
    const { data: profile, error } = await supabase
      .from("profiles")
      .upsert({ user_id: authUserId, ...profileFields }, { onConflict: "user_id" })
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json(mapProfile(profile));
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
