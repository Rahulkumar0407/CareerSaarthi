import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export const runtime = "nodejs";

// GET /api/interviews/stats/patterns
// Reimplements InterviewSession.getPatternAnalysis() static method in TS
export async function GET(req: NextRequest) {
  try {
    const userId = req.nextUrl.searchParams.get("userId");
    if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });

    const { data: sessions, error } = await supabase
      .from("interview_sessions")
      .select("patterns_asked, problems")
      .eq("user_id", userId)
      .eq("status", "completed")
      .in("interview_type", ["dsa", "system-design"]);

    if (error) throw error;

    const patternStats: Record<string, { attempts: number; solved: number; totalScore: number }> = {};

    sessions.forEach((session: any) => {
      (session.patterns_asked || []).forEach((p: any) => {
        if (!patternStats[p.pattern]) {
          patternStats[p.pattern] = { attempts: 0, solved: 0, totalScore: 0 };
        }
        patternStats[p.pattern].attempts++;
        if (p.solved) patternStats[p.pattern].solved++;
        patternStats[p.pattern].totalScore += p.score || 0;
      });
      (session.problems || []).forEach((prob: any) => {
        if (prob.pattern) {
          if (!patternStats[prob.pattern]) {
            patternStats[prob.pattern] = { attempts: 0, solved: 0, totalScore: 0 };
          }
          patternStats[prob.pattern].attempts++;
          if (prob.solved) patternStats[prob.pattern].solved++;
          patternStats[prob.pattern].totalScore += prob.score || 0;
        }
      });
    });

    const analysis = Object.entries(patternStats)
      .map(([pattern, stats]) => ({
        pattern,
        attempts: stats.attempts,
        successRate: stats.attempts > 0 ? Math.round((stats.solved / stats.attempts) * 100) : 0,
        avgScore: stats.attempts > 0 ? Math.round(stats.totalScore / stats.attempts) : 0,
      }))
      .sort((a, b) => a.successRate - b.successRate);

    return NextResponse.json(analysis);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
