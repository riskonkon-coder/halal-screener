import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Cached browser singleton so we only create one Supabase client per tab
let cachedBrowserClient: SupabaseClient | null = null;

// Read and sanitize public Supabase env vars (trim whitespace and surrounding quotes)
function readSanitizedSupabaseEnv(): { url: string; anonKey: string } {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const rawKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

  const clean = (val: string) => val.trim().replace(/^["']|["']$/g, "").trim();

  return {
    url: clean(rawUrl),
    anonKey: clean(rawKey),
  };
}

/**
 * Validates NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.
 * Returns a human-readable error message if missing or malformed, or null if valid.
 */
export function getSupabaseConfigError(): string | null {
  const { url, anonKey } = readSanitizedSupabaseEnv();

  if (!url || !anonKey) {
    return "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY.";
  }

  if (!url.startsWith("https://")) {
    return "NEXT_PUBLIC_SUPABASE_URL must start with https:// (e.g. https://your-project.supabase.co).";
  }

  if (url.includes("xxxxxx.supabase.co") || anonKey.endsWith("...")) {
    return "Supabase env vars still contain placeholder values. Please set your real project URL and publishable/anon key in .env.local.";
  }

  // Block secret/service_role keys from ever being used in the browser
  if (anonKey.startsWith("sb_secret_") || anonKey.includes("service_role")) {
    return "Forbidden: NEXT_PUBLIC_SUPABASE_ANON_KEY must be a public/publishable key, not a secret or service_role key.";
  }

  try {
    new URL(url);
  } catch {
    return "NEXT_PUBLIC_SUPABASE_URL is not a valid URL.";
  }

  return null;
}

// Check whether public Supabase env vars are configured and valid
export function isSupabaseConfigured(): boolean {
  return getSupabaseConfigError() === null;
}

/**
 * Returns a browser-only Supabase client using the public anon/publishable key.
 * Returns null during SSR or when env vars are missing/malformed so guest mode keeps working.
 */
export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (typeof window === "undefined") {
    return null;
  }

  if (cachedBrowserClient) {
    return cachedBrowserClient;
  }

  if (getSupabaseConfigError() !== null) {
    return null;
  }

  const { url, anonKey } = readSanitizedSupabaseEnv();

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
