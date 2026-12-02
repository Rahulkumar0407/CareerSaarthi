import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { supabase } from "@/lib/supabase";
import { mapUser } from "@/lib/server/mappers";

export const runtime = "nodejs";

// GET /api/auth/me
export async function GET(req: NextRequest) {
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    return NextResponse.json({ message: "Server misconfigured" }, { status: 500 });
  }
  try {
    const token = req.headers.get("authorization")?.replace("Bearer ", "");
    if (!token) {
      return NextResponse.json({ message: "No token, authorization denied" }, { status: 401 });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    if (typeof decoded === "string" || !("userId" in decoded)) {
      return NextResponse.json({ message: "Token is not valid" }, { status: 401 });
    }

    const { data: user, error } = await supabase
      .from("users")
      .select("id, email, first_name, last_name, profile_picture, google_id, created_at")
      .eq("id", decoded.userId as string)
      .maybeSingle();

    if (error) throw error;
    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });

    return NextResponse.json(mapUser(user));
  } catch (err) {
    return NextResponse.json({ message: "Token is not valid" }, { status: 401 });
  }
}
