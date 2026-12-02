import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { supabase } from "@/lib/supabase";

export const runtime = "nodejs";

// POST /api/auth/register
export async function POST(req: NextRequest) {
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    return NextResponse.json({ message: "Server misconfigured" }, { status: 500 });
  }
  try {
    const { email, password, firstName, lastName } = await req.json();

    // Check if user already exists
    const { data: existing } = await supabase
      .from("users")
      .select("id")
      .eq("email", email.toLowerCase().trim())
      .maybeSingle();

    if (existing) {
      return NextResponse.json({ message: "User already exists" }, { status: 400 });
    }

    // Hash password (mirrors the Mongoose pre-save hook)
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert user
    const { data: user, error: userErr } = await supabase
      .from("users")
      .insert({
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        first_name: firstName,
        last_name: lastName,
      })
      .select()
      .single();

    if (userErr) throw userErr;

    // Create baseline profile for the new user
    const { error: profileErr } = await supabase.from("profiles").insert({
      user_id: user.id,
      full_name: `${firstName} ${lastName}`,
      email: user.email,
      skills: [],
      certifications: [],
    });

    if (profileErr) throw profileErr;

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });

    return NextResponse.json(
      {
        token,
        userId: user.id,
        user: { email: user.email, firstName: user.first_name, lastName: user.last_name },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ message: "Server error during registration" }, { status: 500 });
  }
}
