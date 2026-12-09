import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Cached singleton so we don't recreate the client on every request
let cachedClient: SupabaseClient | null = null;

// Lazily creates a server-side Supabase client using the Service Role key.
// Lazy initialization ensures `next build` won't crash when env vars are not set locally.
export function getSupabaseAdmin(): SupabaseClient {
  if (cachedClient) {
    return cachedClient;
  }

  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Missing Supabase server configuration. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your environment."
    );
  }

  cachedClient = createClient(url, serviceRoleKey, {
    auth: {
      // Server-side admin client does not need browser session persistence
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return cachedClient;
}
