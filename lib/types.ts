// Domain types shared by the UI and the API route handlers.

export interface AuthUser {
  _id: string;
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  profilePicture?: string;
  googleId?: string;
  createdAt?: string;
}

export interface Profile {
  _id?: string;
  id?: string;
  userId?: string;
  user_id?: string;
  full_name?: string;
  email?: string;
  profile_picture_url?: string;
  title?: string;
  bio?: string;
  location?: string;
  phone?: string;
  website?: string;
  skills?: string[];
  certifications?: string[];
  education?: EducationEntry[];
  experience?: ExperienceEntry[];
  [key: string]: unknown;
}

export interface EducationEntry {
  institution?: string;
  university?: string;
  degree?: string;
  field_of_study?: string;
  graduation_date?: string;
  start_date?: string;
  end_date?: string;
}

export interface ExperienceEntry {
  title?: string;
  company?: string;
  start_date?: string;
  end_date?: string;
  description?: string;
  [key: string]: unknown;
}

export interface Job {
  id: string | number;
  title: string;
  company: string;
  location: string;
  url?: string;
  job_url?: string;
  description: string;
  tags?: string[];
  salary?: string;
  matchScore?: number;
  created_at?: string;
}

export interface SavedJob extends Job {
  user_id?: string;
  job_id?: string;
}

export interface Resume {
  _id?: string;
  id?: string;
  userId?: string;
  title?: string;
  content?: Record<string, unknown>;
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

export interface ResumeAnalysis {
  _id?: string;
  userId?: string;
  fileName?: string;
  jobDescription?: string;
  matchScore?: number;
  missingKeywords?: string[];
  improvementSuggestions?: string[];
  suitableRoles?: string[];
  analysisDate?: string;
  createdAt?: string;
}

export interface CareerRoadmap {
  _id?: string;
  id?: string;
  userId?: string;
  career_goal?: string;
  createdAt?: string;
  [key: string]: unknown;
}

export interface InterviewSession {
  _id?: string;
  id?: string;
  userId?: string;
  interviewType?: string;
  customRole?: string;
  overallScore?: number;
  scores?: Record<string, number>;
  conversation?: unknown[];
  transcript?: unknown[];
  feedback?: Record<string, unknown> | null;
  problems?: unknown[];
  strengths?: string[];
  weakPoints?: string[];
  suggestions?: string[];
  timeTaken?: number;
  questionsAttempted?: number;
  questionsTotal?: number;
  status?: string;
  cheatPenalty?: number;
  completedAt?: string;
  createdAt?: string;
  [key: string]: unknown;
}

export interface ApiError {
  message?: string;
  error?: string;
}
