import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig } from "./config";

let cachedBrowserClient: SupabaseClient | null = null;

/**
 * Returns a singleton browser Supabase client when NEXT_PUBLIC_SUPABASE_* vars
 * are configured, or null to allow seamless fallback Demo Mode.
 */
export function getSupabaseBrowserClient(): SupabaseClient | null {
  const config = getSupabasePublicConfig();
  if (!config) return null;

  if (!cachedBrowserClient) {
    cachedBrowserClient = createBrowserClient(config.url, config.anonKey);
  }
  return cachedBrowserClient;
}
