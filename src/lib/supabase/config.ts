/**
 * Supabase configuration helpers.
 * When the env vars below are missing, the app falls back to an in-memory
 * provider so `npm run build` and local dev keep working without a database.
 */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export function isSupabaseConfigured() {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

/** Server-only: service role key enables trusted writes (bypasses RLS). Never expose to the browser. */
export function hasServiceRole() {
  return Boolean(isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY);
}
