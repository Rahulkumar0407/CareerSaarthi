import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import { getAuthUserId } from "@/lib/server/auth";

export const runtime = "nodejs";

// POST /api/ai/generate — server-side OpenRouter proxy for all chat/completion features.
// Mirrors the model-selection logic that used to live in src/services/ai/openRouterService.js,
// but keeps OPENROUTER_API_KEY on the server instead of shipping it to the browser.
export async function POST(req: NextRequest) {
  const authUserId = await getAuthUserId(req);
  if (!authUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { prompt, systemPrompt = "", featureType = "chat" } = await req.json();
    // An empty string is intentional (e.g. the interview's first turn relies on
    // systemPrompt alone) — only reject when prompt is missing entirely.
    if (typeof prompt !== "string")
      return NextResponse.json({ error: "prompt is required" }, { status: 400 });

    // Free OpenRouter models get congested independently of each other, so a
    // single hardcoded model is a single point of failure. Try each candidate
    // in turn (with a short backoff retry per model) before giving up. The paid
    // gpt-4o-mini has been fully reliable in practice, so it's the last-resort
    // fallback once every free option is exhausted — costs a fraction of a cent
    // per call and only gets used when the free tier is genuinely down.
    let modelChain = [
      "minimax/minimax-m3:free",
      "nvidia/nemotron-3-super-120b-a12b:free",
      "google/gemma-4-31b-it:free",
      "openai/gpt-4o-mini",
    ];
    let responseFormat: any = null;

    if (featureType === "resume" || featureType === "linkedin" || featureType === "explorer") {
      modelChain = ["openai/gpt-4o-mini"]; // paid, reliable — no fallback needed
      responseFormat = { type: "json_object" };
    }

    const messages: Array<{ role: string; content: string }> = [];
    if (systemPrompt) messages.push({ role: "system", content: systemPrompt });
    messages.push({ role: "user", content: prompt });

    let lastErr: any = null;
    for (const model of modelChain) {
      const payload: Record<string, any> = { model, messages };
      if (responseFormat) payload.response_format = responseFormat;

      let delay = 1000;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const response = await axios.post("https://openrouter.ai/api/v1/chat/completions", payload, {
            headers: {
              Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
              "Content-Type": "application/json",
              "HTTP-Referer": process.env.APP_URL || "https://careersaarthi.vercel.app",
              "X-Title": "CareerSaarthi",
            },
          });
          const content = response.data?.choices?.[0]?.message?.content;
          if (!content)
            return NextResponse.json(
              { error: "Unexpected response structure from OpenRouter" },
              { status: 502 }
            );
          return NextResponse.json({ content });
        } catch (err: any) {
          lastErr = err;
          if (err.response?.status !== 429) break; // non-429: this model won't recover, try the next one
          await new Promise((r) => setTimeout(r, delay));
          delay *= 2;
        }
      }
      // Exhausted retries (or hit a non-429 error) for this model — move to the next candidate.
    }
    console.error("AI generate error (all models exhausted):", lastErr?.response?.data || lastErr?.message);
    return NextResponse.json(
      { error: "Failed to generate AI response" },
      { status: lastErr?.response?.status || 500 }
    );
  } catch (err: any) {
    console.error("AI generate error:", err.response?.data || err.message);
    return NextResponse.json({ error: "Failed to generate AI response" }, { status: 500 });
  }
}
