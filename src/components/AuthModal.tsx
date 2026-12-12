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

type AuthMode = "magic" | "password" | "forgot";

const AUTH_COPY: Record<
  Locale,
  {
    title: string;
    subtitle: string;
    forgotTitle: string;
    forgotSubtitle: string;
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
    forgotPassword: string;
    sendResetLink: string;
    backToSignIn: string;
    resetPasswordCta: string;
    switchToSignUp: string;
    switchToSignIn: string;
    sending: string;
    magicSent: string;
    resetSent: string;
    signUpSuccess: string;
    invalidCredentials: string;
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
    forgotTitle: "Reset your password",
    forgotSubtitle:
      "Enter your email address and we'll send you a link to set a new password.",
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
    forgotPassword: "Forgot password?",
    sendResetLink: "Send Reset Link",
    backToSignIn: "Back to Sign In",
    resetPasswordCta: "Reset / Set New Password",
    switchToSignUp: "New here? Create an account",
    switchToSignIn: "Already have an account? Sign in",
    sending: "Please wait...",
    magicSent:
      "Check your inbox! Click the magic link or enter the 6-digit code below.",
    resetSent:
      "Password reset link sent! Check your inbox (and spam folder) and click the link to set a new password.",
    signUpSuccess:
      "Account created! Check your email to confirm your address, then sign in.",
    invalidCredentials:
      "Incorrect email or password. If you previously signed in via email link/OTP or forgot your password, click \"Forgot password?\" below to set a new password.",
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
    forgotTitle: "รีเซ็ตรหัสผ่าน",
    forgotSubtitle:
      "กรอกอีเมลของคุณ แล้วเราจะส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ไปให้ทางอีเมล",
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
    forgotPassword: "ลืมรหัสผ่าน?",
    sendResetLink: "ส่งลิงก์รีเซ็ตรหัสผ่าน",
    backToSignIn: "กลับไปหน้าเข้าสู่ระบบ",
    resetPasswordCta: "รีเซ็ต / ตั้งรหัสผ่านใหม่",
    switchToSignUp: "ยังไม่มีบัญชี? สมัครสมาชิก",
    switchToSignIn: "มีบัญชีแล้ว? เข้าสู่ระบบ",
    sending: "กำลังดำเนินการ...",
    magicSent:
      "ส่งอีเมลแล้ว! คลิกลิงก์ในกล่องข้อความ หรือกรอกรหัส 6 หลักด้านล่าง",
    resetSent:
      "ส่งลิงก์รีเซ็ตรหัสผ่านแล้ว! กรุณาตรวจสอบกล่องข้อความ (รวมถึงโฟลเดอร์สแปม) แล้วคลิกลิงก์เพื่อตั้งรหัสผ่านใหม่",
    signUpSuccess:
      "สร้างบัญชีแล้ว! กรุณายืนยันอีเมลในกล่องข้อความแล้วเข้าสู่ระบบ",
    invalidCredentials:
      "อีเมลหรือรหัสผ่านไม่ถูกต้อง หากคุณเคยเข้าสู่ระบบด้วยลิงก์อีเมล/OTP หรือจำรหัสผ่านไม่ได้ สามารถกด \"ลืมรหัสผ่าน?\" เพื่อตั้งรหัสผ่านใหม่ได้ทันที",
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
    forgotTitle: "إعادة تعيين كلمة المرور",
    forgotSubtitle:
      "أدخل بريدك الإلكتروني وسنرسل لك رابطاً لتعيين كلمة مرور جديدة.",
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
    forgotPassword: "نسيت كلمة المرور؟",
    sendResetLink: "إرسال رابط إعادة التعيين",
    backToSignIn: "العودة إلى تسجيل الدخول",
    resetPasswordCta: "إعادة تعيين / تعيين كلمة مرور جديدة",
    switchToSignUp: "جديد هنا؟ أنشئ حساباً",
    switchToSignIn: "لديك حساب بالفعل؟ سجّل الدخول",
    sending: "يرجى الانتظار...",
    magicSent:
      "تحقق من بريدك! انقر على الرابط السحري أو أدخل الرمز المكوّن من 6 أرقام أدناه.",
    resetSent:
      "تم إرسال رابط إعادة تعيين كلمة المرور! تحقق من بريدك الوارد (ومجلد الرسائل غير المرغوب فيها) وانقر على الرابط لتعيين كلمة مرور جديدة.",
    signUpSuccess:
      "تم إنشاء الحساب! تحقق من بريدك لتأكيد عنوانك ثم سجّل الدخول.",
    invalidCredentials:
      "البريد الإلكتروني أو كلمة المرور غير صحيحة. إذا كنت قد سجّلت الدخول سابقاً عبر رابط البريد/OTP أو نسيت كلمة المرور، انقر على \"نسيت كلمة المرور؟\" أدناه لتعيين كلمة مرور جديدة.",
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

  // Convert raw Supabase/network errors into clear, localized messages
  function formatAuthError(rawMessage: string): {
    text: string;
    isInvalidCredentials: boolean;
  } {
    const lower = rawMessage.toLowerCase();
    if (
      lower.includes("failed to fetch") ||
      lower.includes("networkerror") ||
      lower.includes("load failed")
    ) {
      return { text: copy.networkError, isInvalidCredentials: false };
    }
    if (lower.includes("invalid login credentials")) {
      return { text: copy.invalidCredentials, isInvalidCredentials: true };
    }
    return { text: rawMessage, isInvalidCredentials: false };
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
  const [showForgotShortcut, setShowForgotShortcut] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Switch cleanly to the Forgot Password view while keeping the entered email
  function openForgotPasswordView() {
    setMode("forgot");
    setError(null);
    setMessage(null);
    setShowForgotShortcut(false);
  }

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
        setError(formatAuthError(authError.message).text);
      } else {
        setOtpSent(true);
        setMessage(copy.magicSent);
      }
    } catch (err) {
      setError(
        formatAuthError(
          err instanceof Error ? err.message : "Authentication error"
        ).text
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
        setError(formatAuthError(verifyError.message).text);
      } else {
        onClose();
      }
    } catch (err) {
      setError(
        formatAuthError(
          err instanceof Error ? err.message : "Verification failed"
        ).text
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
    setShowForgotShortcut(false);

    try {
      if (isSignUp) {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (signUpError) {
          setError(formatAuthError(signUpError.message).text);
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
          const formatted = formatAuthError(signInError.message);
          setError(formatted.text);
          setShowForgotShortcut(formatted.isInvalidCredentials);
        } else {
          onClose();
        }
      }
    } catch (err) {
      setError(
        formatAuthError(
          err instanceof Error ? err.message : "Authentication error"
        ).text
      );
    } finally {
      setLoading(false);
    }
  }

  // Send password reset email redirecting through /auth/callback to /reset-password
  async function handleForgotPasswordSubmit(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=/reset-password`;
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        { redirectTo }
      );
      if (resetError) {
        setError(formatAuthError(resetError.message).text);
      } else {
        setMessage(copy.resetSent);
      }
    } catch (err) {
      setError(
        formatAuthError(
          err instanceof Error ? err.message : "Password reset failed"
        ).text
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
              {mode === "forgot" ? copy.forgotTitle : copy.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              {mode === "forgot" ? copy.forgotSubtitle : copy.subtitle}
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
            {/* Auth method tabs (hidden while Magic Link / OTP is disabled or in Forgot Password view) */}
            {ENABLE_MAGIC_LINK_OTP && mode !== "forgot" && (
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
            ) : mode === "forgot" ? (
              /* Forgot Password flow */
              <form
                onSubmit={handleForgotPasswordSubmit}
                className="mt-4 space-y-3"
              >
                <div>
                  <label
                    htmlFor="auth-email-forgot"
                    className="mb-1 block text-xs font-medium text-slate-300"
                  >
                    {copy.emailLabel}
                  </label>
                  <input
                    id="auth-email-forgot"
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
                  {loading ? copy.sending : copy.sendResetLink}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("password");
                    setIsSignUp(false);
                    setError(null);
                    setMessage(null);
                    setShowForgotShortcut(false);
                  }}
                  className="w-full text-center text-xs text-slate-400 transition hover:text-emerald-300"
                >
                  {copy.backToSignIn}
                </button>
              </form>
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
                  {/* Forgot password link shown in Sign In mode */}
                  {!isSignUp && (
                    <div className="mt-1.5 flex justify-end">
                      <button
                        type="button"
                        onClick={openForgotPasswordView}
                        className="text-xs font-medium text-emerald-400 transition hover:text-emerald-300 hover:underline"
                      >
                        {copy.forgotPassword}
                      </button>
                    </div>
                  )}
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
                    setShowForgotShortcut(false);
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
              <div className="mt-3 space-y-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                <p className="leading-relaxed">{error}</p>
                {/* Quick-action button when invalid credentials occur */}
                {showForgotShortcut && mode === "password" && !isSignUp && (
                  <button
                    type="button"
                    onClick={openForgotPasswordView}
                    className="w-full rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                  >
                    {copy.resetPasswordCta}
                  </button>
                )}
              </div>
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
