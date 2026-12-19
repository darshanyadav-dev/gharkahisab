import { createBrowserClient } from "@supabase/ssr";
import { requireSupabasePublicConfig } from "@/lib/supabase/config";

/**
 * Creates a Supabase client for use in Browser / Client Components.
 * Uses only public URL and anon key; never exposes service-role keys.
 */
export function createClient() {
  const { url, anonKey } = requireSupabasePublicConfig();
  return createBrowserClient(url, anonKey);
}
