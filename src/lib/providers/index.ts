import "server-only";
import { hasServiceRole } from "@/lib/supabase/config";
import { memoryProvider } from "./memory";
import { supabaseProvider } from "./supabase";
import type { DataProvider } from "./types";

export * from "./types";

/**
 * Returns the active data provider.
 * - Supabase when NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are set
 *   (or DATA_PROVIDER=supabase to force it).
 * - In-memory fallback otherwise (dev/CI builds without a database; data resets on restart).
 */
export function getDataProvider(): DataProvider {
  const forced = process.env.DATA_PROVIDER;
  if (forced === "memory") return memoryProvider;
  if (forced === "supabase" || hasServiceRole()) return supabaseProvider;
  return memoryProvider;
}
