import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { mapProfile } from "@/lib/server/mappers";

export const runtime = "nodejs";

// POST /api/profiles — upsert
export async function POST(req: NextRequest) {
  try {
    const {
      userId,
      _id,
      __v,
      id,
      user_id,
      created_at,
      updated_at,
      ...profileFields
    } = await req.json();
    if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });
    const { data: profile, error } = await supabase
      .from("profiles")
      .upsert({ user_id: userId, ...profileFields }, { onConflict: "user_id" })
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json(mapProfile(profile));
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
