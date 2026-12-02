// Server-only Supabase client (service role).
// Never import this from a client component — it holds the service role key.
import { createClient } from "@supabase/supabase-js";

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.error("\u274c Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.");
}

export const supabase = createClient(
  process.env.SUPABASE_URL as string,
  process.env.SUPABASE_SERVICE_ROLE_KEY as string,
  {
    auth: {
      // We manage our own JWTs — disable Supabase Auth session handling
      persistSession: false,
      autoRefreshToken: false,
    },
  }
);
