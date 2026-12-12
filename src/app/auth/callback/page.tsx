"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabaseClient";

// Only allow safe internal paths (e.g. "/reset-password"), blocking open redirects
function getSafeNextPath(rawNext: string | null): string {
  if (!rawNext || !rawNext.startsWith("/") || rawNext.startsWith("//")) {
    return "/portfolio";
  }
  return rawNext;
}

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    let active = true;

    async function handleCallback() {
      const searchParams = new URLSearchParams(window.location.search);
      const nextPath = getSafeNextPath(searchParams.get("next"));
      const code = searchParams.get("code");
      const queryError =
        searchParams.get("error_description") || searchParams.get("error");

      // Forward explicit auth errors to the target page so it can show a friendly message
      if (queryError) {
        const separator = nextPath.includes("?") ? "&" : "?";
        router.replace(
          `${nextPath}${separator}error=${encodeURIComponent(queryError)}`
        );
        return;
      }

      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        router.replace(nextPath);
        return;
      }

      // PKCE flow: exchange ?code= for a browser session before redirecting
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (!active) return;

        if (error) {
          const separator = nextPath.includes("?") ? "&" : "?";
          router.replace(
            `${nextPath}${separator}error=${encodeURIComponent(error.message)}`
          );
          return;
        }

        router.replace(nextPath);
        return;
      }

      // Implicit flow (#access_token=... or #error=...): wait briefly for Supabase
      // detectSessionInUrl to parse the hash, then forward to the target page
      const hashParams = new URLSearchParams(
        window.location.hash.replace(/^#/, "")
      );
      const hashError =
        hashParams.get("error_description") || hashParams.get("error");
      if (hashError) {
        const separator = nextPath.includes("?") ? "&" : "?";
        router.replace(
          `${nextPath}${separator}error=${encodeURIComponent(hashError)}`
        );
        return;
      }

      await supabase.auth.getSession();
      if (!active) return;
      router.replace(nextPath);
    }

    handleCallback();

    return () => {
      active = false;
    };
  }, [router]);

  return (
    <main className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center shadow-xl">
        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
        <p className="text-sm font-medium text-slate-200">
          Completing sign-in...
        </p>
      </div>
    </main>
  );
}
