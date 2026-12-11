"use client";

import { useState, type FormEvent } from "react";
import type { Locale } from "@/lib/i18n";
import {
  getSupabaseBrowserClient,
  getSupabaseConfigError,
} from "@/lib/supabaseClient";

// Temporarily disable Magic Link / OTP until a custom sending domain is verified in Resend
const ENABLE_MAGIC_LINK_OTP = false;

interface AuthModalProps {
  locale: Locale;
  onClose: () => void;
}

type AuthMode = "magic" | "password";

const AUTH_COPY: Record<
  Locale,
  {
    title: string;
    subtitle: string;
    magicTab: string;
    passwordTab: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    otpLabel: string;
    otpPlaceholder: string;
    sendMagicLink: string;
    verifyOtp: string;
    signInPassword: string;
    signUpPassword: string;
    switchToSignUp: string;
    switchToSignIn: string;
    sending: string;
    magicSent: string;
    signUpSuccess: string;
    guestNote: string;
    notConfigured: string;
    networkError: string;
    close: string;
  }
> = {
  en: {
    title: "Sign in to Cloud Sync",
    subtitle:
      "Sync your portfolio, transactions, watchlist, and Zakat history across devices. Optional — guest mode stays available anytime.",
    magicTab: "Magic Link / OTP",
    passwordTab: "Email & Password",
    emailLabel: "Email address",
    emailPlaceholder: "you@example.com",
    passwordLabel: "Password",
    passwordPlaceholder: "At least 6 characters",
    otpLabel: "Or enter 6-digit code from email",
    otpPlaceholder: "123456",
    sendMagicLink: "Send Magic Link / Code",
    verifyOtp: "Verify Code",
    signInPassword: "Sign In",
    signUpPassword: "Create Account",
    switchToSignUp: "New here? Create an account",
    switchToSignIn: "Already have an account? Sign in",
    sending: "Please wait...",
    magicSent:
      "Check your inbox! Click the magic link or enter the 6-digit code below.",
    signUpSuccess:
      "Account created! Check your email to confirm your address, then sign in.",
    guestNote:
      "Your existing local data will be safely migrated to the cloud on first sign-in.",
    notConfigured:
      "Cloud sync is not configured yet (missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY). Guest mode continues to work locally.",
    networkError:
      "Unable to reach the authentication server (Failed to fetch). Please check your internet connection, disable ad-blockers for this site, or verify NEXT_PUBLIC_SUPABASE_URL.",
    close: "Close",
  },
  th: {
    title: "เข้าสู่ระบบเพื่อซิงค์พอร์ตขึ้นคลาวด์",
    subtitle:
      "ซิงค์พอร์ตโฟลิโอ รายการซื้อขาย รายการโปรด และประวัติซะกาตข้ามอุปกรณ์ (ไม่บังคับ — ใช้งานแบบ Guest ได้ตามปกติ)",
    magicTab: "ลิงก์อีเมล / OTP",
    passwordTab: "อีเมล & รหัสผ่าน",
    emailLabel: "อีเมล",
    emailPlaceholder: "you@example.com",
    passwordLabel: "รหัสผ่าน",
    passwordPlaceholder: "อย่างน้อย 6 ตัวอักษร",
    otpLabel: "หรือกรอกรหัส OTP 6 หลักจากอีเมล",
    otpPlaceholder: "123456",
    sendMagicLink: "ส่งลิงก์เข้าสู่ระบบ / OTP",
    verifyOtp: "ยืนยันรหัส OTP",
    signInPassword: "เข้าสู่ระบบ",
    signUpPassword: "สมัครสมาชิก",
    switchToSignUp: "ยังไม่มีบัญชี? สมัครสมาชิก",
    switchToSignIn: "มีบัญชีแล้ว? เข้าสู่ระบบ",
    sending: "กำลังดำเนินการ...",
    magicSent:
      "ส่งอีเมลแล้ว! คลิกลิงก์ในกล่องข้อความ หรือกรอกรหัส 6 หลักด้านล่าง",
    signUpSuccess:
      "สร้างบัญชีแล้ว! กรุณายืนยันอีเมลในกล่องข้อความแล้วเข้าสู่ระบบ",
    guestNote:
      "ข้อมูลพอร์ตที่บันทึกไว้ในเครื่องจะถูกย้ายขึ้นคลาวด์ให้อัตโนมัติเมื่อเข้าสู่ระบบครั้งแรก",
    notConfigured:
      "ยังไม่ได้ตั้งค่าคลาวด์ (ไม่พบ NEXT_PUBLIC_SUPABASE_URL หรือ NEXT_PUBLIC_SUPABASE_ANON_KEY) คุณยังใช้งานแบบ Guest ในเครื่องได้ตามปกติ",
    networkError:
      "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ยืนยันตัวตนได้ (Failed to fetch) กรุณาตรวจสอบอินเทอร์เน็ต ปิด Ad-blocker ชั่วคราว หรือตรวจสอบค่า NEXT_PUBLIC_SUPABASE_URL",
    close: "ปิด",
  },
  ar: {
    title: "تسجيل الدخول للمزامنة السحابية",
    subtitle:
      "زامن محفظتك ومعاملاتك وقائمة المراقبة وسجل الزكاة عبر أجهزتك. اختياري — يظل وضع الضيف متاحاً دائماً.",
    magicTab: "رابط سحري / رمز OTP",
    passwordTab: "البريد وكلمة المرور",
    emailLabel: "البريد الإلكتروني",
    emailPlaceholder: "you@example.com",
    passwordLabel: "كلمة المرور",
    passwordPlaceholder: "6 أحرف على الأقل",
    otpLabel: "أو أدخل الرمز المكوّن من 6 أرقام من بريدك",
    otpPlaceholder: "123456",
    sendMagicLink: "إرسال الرابط السحري / الرمز",
    verifyOtp: "تأكيد الرمز",
    signInPassword: "تسجيل الدخول",
    signUpPassword: "إنشاء حساب",
    switchToSignUp: "جديد هنا؟ أنشئ حساباً",
    switchToSignIn: "لديك حساب بالفعل؟ سجّل الدخول",
    sending: "يرجى الانتظار...",
    magicSent:
      "تحقق من بريدك! انقر على الرابط السحري أو أدخل الرمز المكوّن من 6 أرقام أدناه.",
    signUpSuccess:
      "تم إنشاء الحساب! تحقق من بريدك لتأكيد عنوانك ثم سجّل الدخول.",
    guestNote:
      "سيتم نقل بياناتك المحلية بأمان إلى السحابة تلقائياً عند أول تسجيل دخول.",
    notConfigured:
      "المزامنة السحابية غير مُعدّة بعد. يمكنك الاستمرار في استخدام وضع الضيف محلياً.",
    networkError:
      "تعذّر الاتصال بخادم المصادقة (Failed to fetch). يرجى التحقق من اتصالك بالإنترنت أو تعطيل مانع الإعلانات أو مراجعة NEXT_PUBLIC_SUPABASE_URL.",
    close: "إغلاق",
  },
};

export default function AuthModal({ locale, onClose }: AuthModalProps) {
  const copy = AUTH_COPY[locale];
  const isRtl = locale === "ar";
  const supabase = getSupabaseBrowserClient();
  const configError = getSupabaseConfigError();

  // Convert raw network/fetch failures into a clear, localized message
  function formatAuthError(rawMessage: string): string {
    const lower = rawMessage.toLowerCase();
    if (
      lower.includes("failed to fetch") ||
      lower.includes("networkerror") ||
      lower.includes("load failed")
    ) {
      return copy.networkError;
    }
    return rawMessage;
  }

  // Default to password mode while Magic Link / OTP is disabled
  const [mode, setMode] = useState<AuthMode>(
    ENABLE_MAGIC_LINK_OTP ? "magic" : "password"
  );
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Send Email Magic Link / OTP code
  async function handleSendMagicLink(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const redirectUrl = `${window.location.origin}${window.location.pathname}`;
      const { error: authError } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: { emailRedirectTo: redirectUrl },
      });
      if (authError) {
        setError(formatAuthError(authError.message));
      } else {
        setOtpSent(true);
        setMessage(copy.magicSent);
      }
    } catch (err) {
      setError(
        formatAuthError(
          err instanceof Error ? err.message : "Authentication error"
        )
      );
    } finally {
      setLoading(false);
    }
  }

  // Verify 6-digit email OTP code
  async function handleVerifyOtp(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError(null);

    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: otpCode.trim(),
        type: "email",
      });
      if (verifyError) {
        setError(formatAuthError(verifyError.message));
      } else {
        onClose();
      }
    } catch (err) {
      setError(
        formatAuthError(
          err instanceof Error ? err.message : "Verification failed"
        )
      );
    } finally {
      setLoading(false);
    }
  }

  // Sign in or sign up with Email + Password
  async function handlePasswordSubmit(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (isSignUp) {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (signUpError) {
          setError(formatAuthError(signUpError.message));
        } else if (data.session) {
          onClose();
        } else {
          setMessage(copy.signUpSuccess);
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) {
          setError(formatAuthError(signInError.message));
        } else {
          onClose();
        }
      }
    } catch (err) {
      setError(
        formatAuthError(
          err instanceof Error ? err.message : "Authentication error"
        )
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="auth-modal-title"
              className="text-lg font-bold text-white"
            >
              {copy.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              {copy.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* Missing or malformed env vars fallback */}
        {!supabase ? (
          <div className="mt-5 space-y-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
            <p>{copy.notConfigured}</p>
            {configError && (
              <p className="font-mono text-[11px] text-amber-300/90">
                {configError}
              </p>
            )}
          </div>
        ) : (
          <>
            {/* Auth method tabs (hidden while Magic Link / OTP is disabled) */}
            {ENABLE_MAGIC_LINK_OTP && (
              <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode("magic");
                    setError(null);
                    setMessage(null);
                  }}
                  className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                    mode === "magic"
                      ? "bg-emerald-500 text-slate-950"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {copy.magicTab}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("password");
                    setError(null);
                    setMessage(null);
                  }}
                  className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                    mode === "password"
                      ? "bg-emerald-500 text-slate-950"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {copy.passwordTab}
                </button>
              </div>
            )}

            {/* Magic Link / OTP flow */}
            {ENABLE_MAGIC_LINK_OTP && mode === "magic" ? (
              <div className="mt-4 space-y-4">
                <form onSubmit={handleSendMagicLink} className="space-y-3">
                  <div>
                    <label
                      htmlFor="auth-email-magic"
                      className="mb-1 block text-xs font-medium text-slate-300"
                    >
                      {copy.emailLabel}
                    </label>
                    <input
                      id="auth-email-magic"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={copy.emailPlaceholder}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
                  >
                    {loading ? copy.sending : copy.sendMagicLink}
                  </button>
                </form>

                {/* Optional 6-digit OTP input once email is sent */}
                {otpSent && (
                  <form
                    onSubmit={handleVerifyOtp}
                    className="space-y-2 border-t border-slate-800 pt-4"
                  >
                    <label
                      htmlFor="auth-otp-code"
                      className="block text-xs font-medium text-slate-300"
                    >
                      {copy.otpLabel}
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="auth-otp-code"
                        type="text"
                        inputMode="numeric"
                        required
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder={copy.otpPlaceholder}
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 font-mono text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={loading}
                        className="shrink-0 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25 disabled:opacity-50"
                      >
                        {copy.verifyOtp}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ) : (
              /* Email + Password flow */
              <form onSubmit={handlePasswordSubmit} className="mt-4 space-y-3">
                <div>
                  <label
                    htmlFor="auth-email-pw"
                    className="mb-1 block text-xs font-medium text-slate-300"
                  >
                    {copy.emailLabel}
                  </label>
                  <input
                    id="auth-email-pw"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={copy.emailPlaceholder}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="auth-password"
                    className="mb-1 block text-xs font-medium text-slate-300"
                  >
                    {copy.passwordLabel}
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={copy.passwordPlaceholder}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
                >
                  {loading
                    ? copy.sending
                    : isSignUp
                      ? copy.signUpPassword
                      : copy.signInPassword}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp((prev) => !prev);
                    setError(null);
                    setMessage(null);
                  }}
                  className="w-full text-center text-xs text-slate-400 transition hover:text-emerald-300"
                >
                  {isSignUp ? copy.switchToSignIn : copy.switchToSignUp}
                </button>
              </form>
            )}

            {/* Status / Error feedback */}
            {message && (
              <p className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300">
                {message}
              </p>
            )}
            {error && (
              <p className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                {error}
              </p>
            )}

            <p className="mt-4 text-center text-[11px] text-slate-500">
              {copy.guestNote}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
