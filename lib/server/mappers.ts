// Row → frontend-shape mappers, carried over verbatim from the Express routes.

// users row → the shape the frontend already expects
export function mapUser(row: any) {
  if (!row) return null;
  return {
    _id: row.id, // legacy field name the frontend may use
    id: row.id,
    email: row.email,
    firstName: row.first_name,
    lastName: row.last_name,
    profilePicture: row.profile_picture,
    googleId: row.google_id,
    createdAt: row.created_at,
  };
}

export function mapProfile(row: any) {
  if (!row) return null;
  return { ...row, _id: row.id, userId: row.user_id };
}

export function mapResume(row: any) {
  if (!row) return null;
  return {
    ...row,
    _id: row.id,
    userId: row.user_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapAnalysis(row: any) {
  if (!row) return null;
  return {
    ...row,
    _id: row.id,
    userId: row.user_id,
    fileName: row.file_name,
    jobDescription: row.job_description,
    matchScore: row.match_score,
    missingKeywords: row.missing_keywords,
    improvementSuggestions: row.improvement_suggestions,
    suitableRoles: row.suitable_roles,
    analysisDate: row.analysis_date,
    createdAt: row.created_at,
  };
}

export function mapRoadmap(row: any) {
  if (!row) return null;
  return {
    ...row,
    _id: row.id,
    userId: row.user_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// Maps saved jobs to the format the frontend expects
export function mapSavedJob(row: any) {
  if (!row) return null;
  return {
    id: row.id,
    user_id: row.user_id,
    job_id: row.job_id,
    title: row.job_title,
    company: row.company_name,
    location: row.location,
    url: row.job_url,
    job_url: row.job_url, // Keep unified key mapping
    description: row.description,
    created_at: row.created_at,
  };
}
