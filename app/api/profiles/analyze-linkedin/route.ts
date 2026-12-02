import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import { supabase } from "@/lib/supabase";
import { extractPdfText } from "@/lib/server/pdf";
import { getAuthUserId } from "@/lib/server/auth";

export const runtime = "nodejs";

// POST /api/profiles/analyze-linkedin — AI logic UNCHANGED
export async function POST(req: NextRequest) {
  const authUserId = await getAuthUserId(req);
  if (!authUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const form = await req.formData();
    const file = form.get("linkedinPdf") as File | null;

    if (!file) return NextResponse.json({ error: "LinkedIn PDF is required" }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());
    const profileText = await extractPdfText(buffer);

    // Cross-reference with the user's stated skills, same as resumes.js's /analyze route.
    const { data: userProfile } = await supabase
      .from("profiles")
      .select("skills")
      .eq("user_id", authUserId)
      .maybeSingle();
    const userSkills = userProfile?.skills?.join(", ") || "Not specified";

    const prompt = `You are an expert LinkedIn Profile Strategist and Career Coach.
    Analyze the following LinkedIn profile extracted text and provide a comprehensive, actionable optimization report.
    Rules:
    1. Return ONLY a valid JSON object.
    2. Be critical but constructive.
    3. For 'improved' experience points, use strong action verbs and quantifiable results.
    4. identify matching and missing skills based on high-demand roles, cross-referencing the user's stated profile skills below.
    Profile Context:
    """${profileText}"""
    User's Stated Profile Skills: ${userSkills}
    Required JSON Structure:
    {
      "overallScore": number (1-100),
      "stats": { "keywords": number, "actionVerbs": number, "missingSections": number },
      "sections": {
        "headline": { "score": number, "current": "string", "analysis": "string", "suggestions": ["string"] },
        "about": { "score": number, "current": "string", "analysis": "string", "buzzwords": ["string"], "suggestion": "string" },
        "experience": { "score": number, "items": [{ "role": "string", "original": "string", "improved": "string", "impact": "High" }] },
        "skills": { "gapAnalysis": ["string"], "topSkills": ["string"] }
      }
    }`;

    const apiKey = process.env.OPENROUTER_API_KEY;
    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
      }
    );
    const result = JSON.parse(response.data.choices[0].message.content);
    return NextResponse.json(result);
  } catch (err) {
    console.error("LinkedIn Analysis error:", err);
    return NextResponse.json({ error: "Failed to analyze LinkedIn profile" }, { status: 500 });
  }
}
