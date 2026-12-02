import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import { getAuthUserId } from "@/lib/server/auth";

export const runtime = "nodejs";

// POST /api/ai/gemini — server-side Gemini proxy with a rotating key pool and 429 backoff,
// so no GEMINI_API_KEY_* ever reaches the client bundle.
export async function POST(req: NextRequest) {
  const authUserId = await getAuthUserId(req);
  if (!authUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { model = "gemini-2.5-flash", body } = await req.json();
    if (!body) return NextResponse.json({ error: "body is required" }, { status: 400 });

    const keys = Object.keys(process.env)
      .filter((k) => k.startsWith("GEMINI_API_KEY_"))
      .map((k) => process.env[k])
      .filter(Boolean);
    if (keys.length === 0)
      return NextResponse.json({ error: "No Gemini API keys configured" }, { status: 500 });

    let delay = 1000;
    let lastResponse: any = null;
    for (let i = 0; i < 3; i++) {
      const apiKey = keys[Math.floor(Math.random() * keys.length)];
      const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        body,
        { headers: { "Content-Type": "application/json" }, validateStatus: () => true }
      );
      if (response.status !== 429) return NextResponse.json(response.data, { status: response.status });
      lastResponse = response;
      await new Promise((r) => setTimeout(r, delay));
      delay *= 2;
    }
    return NextResponse.json(lastResponse?.data || { error: "Rate limit exceeded after retries" }, {
      status: 429,
    });
  } catch (err: any) {
    console.error("Gemini proxy error:", err.response?.data || err.message);
    return NextResponse.json({ error: "Failed to call Gemini" }, { status: 500 });
  }
}
