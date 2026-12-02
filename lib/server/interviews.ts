// interview_sessions column mapping helpers, carried over verbatim from the
// Express routes.

// Map camelCase request body → snake_case DB columns for interview_sessions
export function sessionToDb(data: any) {
  return {
    user_id: data.userId,
    interview_type: data.interviewType,
    custom_role: data.customRole || "",
    config: data.config || {},
    overall_score: data.overallScore || 0,
    scores: data.scores || {},
    patterns_asked: data.patternsAsked || [],
    conversation: data.conversation || [],
    transcript: data.transcript || [],
    feedback: data.feedback || null,
    problems: data.problems || [],
    strengths: data.strengths || [],
    weak_points: data.weakPoints || [],
    suggestions: data.suggestions || [],
    time_taken: data.timeTaken || 0,
    questions_attempted: data.questionsAttempted || 0,
    questions_total: data.questionsTotal || 0,
    status: data.status || "completed",
    cheat_penalty: data.cheatPenalty || 0,
    completed_at: data.completedAt || new Date().toISOString(),
  };
}

// Map snake_case DB row → camelCase response (mirrors original Mongoose shape)
export function sessionFromDb(row: any) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    userId: row.user_id,
    interviewType: row.interview_type,
    customRole: row.custom_role,
    config: row.config,
    overallScore: row.overall_score,
    scores: row.scores,
    patternsAsked: row.patterns_asked,
    conversation: row.conversation,
    transcript: row.transcript,
    feedback: row.feedback,
    problems: row.problems,
    strengths: row.strengths,
    weakPoints: row.weak_points,
    suggestions: row.suggestions,
    timeTaken: row.time_taken,
    questionsAttempted: row.questions_attempted,
    questionsTotal: row.questions_total,
    status: row.status,
    cheatPenalty: row.cheat_penalty,
    completedAt: row.completed_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// All columns except conversation (mirrors Mongoose .select('-conversation'))
export const HISTORY_COLUMNS = [
  "id",
  "user_id",
  "interview_type",
  "custom_role",
  "config",
  "overall_score",
  "scores",
  "patterns_asked",
  "transcript",
  "feedback",
  "problems",
  "strengths",
  "weak_points",
  "suggestions",
  "time_taken",
  "questions_attempted",
  "questions_total",
  "status",
  "cheat_penalty",
  "completed_at",
  "created_at",
  "updated_at",
].join(", ");
