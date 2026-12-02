import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import { supabase } from "@/lib/supabase";
import { extractPdfText } from "@/lib/server/pdf";
import { getAuthUserId } from "@/lib/server/auth";

export const runtime = "nodejs";

// POST /api/resumes/analyze — AI analysis, logic UNCHANGED
export async function POST(req: NextRequest) {
  const authUserId = await getAuthUserId(req);
  if (!authUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const form = await req.formData();
    const jobDescription = form.get("jobDescription") as string | null;
    const file = form.get("resume") as File | null;

    if (!file) return NextResponse.json({ error: "Resume file is required" }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());
    const resumeText = await extractPdfText(buffer);

    // Fetch user profile skills from Supabase
    const { data: profile } = await supabase
      .from("profiles")
      .select("skills")
      .eq("user_id", authUserId)
      .maybeSingle();
    const userSkills = profile?.skills?.join(", ") || "Not specified";

    let prompt;
    if (jobDescription && jobDescription.trim()) {
      prompt = `You are an expert HR tech analyst. Analyze the provided resume text against the job description, considering the user's listed skills from their profile.
        - **Job Description**: """${jobDescription}"""
        - **Resume Text**: """${resumeText}"""
        - **User's Profile Skills**: ${userSkills}
        Provide a 'Job Match Score' from 1-100. Also, provide a 'Missing Keywords' array with critical terms from the job description that are not in the resume, an 'Improvement Suggestions' array with 3 actionable pieces of advice on how to better tailor the resume for this role, and a 'suitable_roles' array with 3-4 other job titles that would be a good fit based on the resume.
        Return ONLY a valid JSON object with the structure: { "job_match_score": number, "missing_keywords": ["string"], "improvement_suggestions": ["string"], "suitable_roles": ["string"] }`;
    } else {
      prompt = `You are an expert HR tech analyst. Analyze the following resume and identify the key skills, experiences, and qualifications. Based on this analysis, suggest 5-6 suitable job roles that the person could fit into.
        - **Resume Text**: """${resumeText}"""
        - **User's Profile Skills**: ${userSkills}
        Return ONLY a valid JSON object with the structure: { "suitable_roles": ["string"], "improvement_suggestions": ["string"], "job_match_score": number }`;
    }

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

    // Save analysis to Supabase
    const { error: saveErr } = await supabase.from("resume_analyses").insert({
      user_id: authUserId,
      file_name: file.name,
      job_description: jobDescription ?? undefined,
      match_score: result.job_match_score || 0,
      missing_keywords: result.missing_keywords || [],
      improvement_suggestions: result.improvement_suggestions || [],
      suitable_roles: result.suitable_roles || [],
    });
    if (saveErr) console.error("Failed to save analysis:", saveErr.message);

    return NextResponse.json(result);
  } catch (err: any) {
    console.error("Analysis error:", err.response ? err.response.data : err);
    return NextResponse.json(
      {
        error: "Failed to analyze resume",
        details: err.response ? err.response.data : err.message,
      },
      { status: 500 }
    );
  }
}
