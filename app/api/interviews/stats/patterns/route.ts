import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { getAuthUserId } from "@/lib/server/auth";

export const runtime = "nodejs";

// GET /api/interviews/stats/patterns
// Reimplements InterviewSession.getPatternAnalysis() static method in TS
export async function GET(req: NextRequest) {
  const authUserId = await getAuthUserId(req);
  if (!authUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { data: sessions, error } = await supabase
      .from("interview_sessions")
      .select("patterns_asked, problems")
      .eq("user_id", authUserId)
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
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
