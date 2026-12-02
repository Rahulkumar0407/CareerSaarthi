import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import { supabase } from "@/lib/supabase";

export const runtime = "nodejs";

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const client = new OAuth2Client(GOOGLE_CLIENT_ID);

// POST /api/auth/google
// Frontend sends { idToken } — this does NOT change.
export async function POST(req: NextRequest) {
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    return NextResponse.json({ message: "Server misconfigured" }, { status: 500 });
  }
  try {
    if (!GOOGLE_CLIENT_ID) {
      return NextResponse.json(
        { message: "Google Client ID not configured on server" },
        { status: 500 }
      );
    }

    const { idToken } = await req.json();

    // --- Step 1: Verify the Google ID token ---
    const ticket = await client.verifyIdToken({
      idToken,
      audience: GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const {
      sub: googleId,
      email,
      given_name: firstName,
      family_name: lastName,
      picture: profilePicture,
    } = payload;

    // --- Step 2: Look up existing user by email ---
    let { data: user, error: fetchErr } = await supabase
      .from("users")
      .select("*")
      .eq("email", email.toLowerCase().trim())
      .maybeSingle();

    if (fetchErr) throw fetchErr;

    if (user) {
      // User exists — patch google_id / profile_picture if missing
      const updates: Record<string, any> = {};
      if (!user.google_id) updates.google_id = googleId;
      if (!user.profile_picture) updates.profile_picture = profilePicture;

      if (Object.keys(updates).length > 0) {
        const { data: updated, error: updateErr } = await supabase
          .from("users")
          .update(updates)
          .eq("id", user.id)
          .select()
          .single();

        if (updateErr) throw updateErr;
        user = updated;
      }
    } else {
      // New user — create user row
      const { data: newUser, error: insertErr } = await supabase
        .from("users")
        .insert({
          email: email.toLowerCase().trim(),
          google_id: googleId,
          first_name: firstName,
          last_name: lastName,
          profile_picture: profilePicture,
        })
        .select()
        .single();

      if (insertErr) throw insertErr;
      user = newUser;

      // Create baseline profile
      const { error: profileErr } = await supabase.from("profiles").insert({
        user_id: user.id,
        full_name: `${firstName} ${lastName}`,
        email: user.email,
        profile_picture_url: profilePicture,
        skills: [],
        certifications: [],
      });

      if (profileErr) throw profileErr;
    }

    // --- Step 3: Sign our own JWT ---
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });

    return NextResponse.json({
      token,
      userId: user.id,
      user: {
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        profilePicture: user.profile_picture,
      },
    });
  } catch (err) {
    console.error("Google Auth Error:", err);
    return NextResponse.json({ message: "Google authentication failed" }, { status: 400 });
  }
}
