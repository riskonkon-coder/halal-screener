import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

// Allowed UI locale codes stored alongside each vote
const ALLOWED_LANGS = new Set(["en", "th", "ar"]);

// Canonical feature vote options matching FeatureVoteCard.tsx
const ALLOWED_FEATURES = new Set([
  "LINE Status Alerts",
  "Thai SET Full Screening",
  "Zakat & Tathir PDF Report",
]);

// Maximum character lengths to keep database records clean and bounded
const MAX_FEATURE_LEN = 100;
const MAX_COMMENT_LEN = 500;
const MAX_CONTACT_LEN = 120;

const FEEDBACK_RATE_LIMIT = 10; // max 10 votes per 10 minutes per IP
const FEEDBACK_WINDOW_MS = 10 * 60 * 1000;

// Helper: trims a string value and enforces a maximum length
function sanitizeString(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

// POST /api/feedback — records a v4.0 feature vote in Supabase `public.feature_feedback`
export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`feedback:${ip}`, FEEDBACK_RATE_LIMIT, FEEDBACK_WINDOW_MS);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  try {
    const body = await request.json().catch(() => null);

    const selectedFeature = sanitizeString(body?.selected_feature, MAX_FEATURE_LEN);
    const comment = sanitizeString(body?.comment, MAX_COMMENT_LEN);
    const contact = sanitizeString(body?.contact, MAX_CONTACT_LEN);
    const rawLang = sanitizeString(body?.lang, 10).toLowerCase();
    const lang = ALLOWED_LANGS.has(rawLang) ? rawLang : "en";

    // Validate that the user chose one of the allowed feature options
    if (!selectedFeature || !ALLOWED_FEATURES.has(selectedFeature)) {
      return NextResponse.json(
        { error: "Please select a valid feature to vote for." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { error: dbError } = await supabase.from("feature_feedback").insert({
      selected_feature: selectedFeature,
      comment: comment || null,
      contact: contact || null,
      lang,
    });

    if (dbError) {
      console.error("Supabase feature_feedback insert error:", dbError);
      return NextResponse.json(
        { error: "Unable to record your vote right now. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Feedback route unexpected error:", error);
    return NextResponse.json(
      { error: "Unable to record your vote right now. Please try again." },
      { status: 500 }
    );
  }
}
