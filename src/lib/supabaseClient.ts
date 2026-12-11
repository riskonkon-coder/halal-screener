import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Cached browser singleton so we only create one Supabase client per tab
let cachedBrowserClient: SupabaseClient | null = null;

// Check whether public Supabase env vars are available in the client bundle
export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

/**
 * Returns a browser-only Supabase client using the public anon/publishable key.
 * Returns null during SSR or when env vars are missing so guest mode keeps working.
 */
export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (typeof window === "undefined") {
    return null;
  }

  if (cachedBrowserClient) {
    return cachedBrowserClient;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return null;
  }

  // Works with both legacy anon JWT keys and new `sb_publishable_` keys
  cachedBrowserClient = createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });

  return cachedBrowserClient;
}
