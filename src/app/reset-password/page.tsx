"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import type { Locale } from "@/lib/i18n";
import { getSupabaseBrowserClient } from "@/lib/supabaseClient";

const RESET_COPY: Record<
  Locale,
  {
    title: string;
    subtitle: string;
    verifying: string;
    newPasswordLabel: string;
    confirmPasswordLabel: string;
    passwordPlaceholder: string;
    submitButton: string;
    updating: string;
    mismatchError: string;
    tooShortError: string;
    invalidTitle: string;
    invalidDesc: string;
    backHome: string;
    goPortfolio: string;
    successTitle: string;
    successDesc: string;
    notConfigured: string;
  }
> = {
  en: {
    title: "Set a New Password",
    subtitle: "Enter your new password below to regain access to your account.",
    verifying: "Verifying your reset link...",
    newPasswordLabel: "New Password",
    confirmPasswordLabel: "Confirm New Password",
    passwordPlaceholder: "At least 6 characters",
    submitButton: "Update Password",
    updating: "Updating password...",
    mismatchError: "Passwords do not match. Please re-enter both fields.",
    tooShortError: "Password must be at least 6 characters long.",
    invalidTitle: "Reset link is invalid or expired",
    invalidDesc:
      "This password reset link may have expired or already been used. Please request a new reset link from the Sign In dialog.",
    backHome: "Back to Home",
    goPortfolio: "Go to Portfolio",
    successTitle: "Password Updated!",
    successDesc:
      "Your password has been updated successfully. Redirecting you to your portfolio...",
    notConfigured:
      "Cloud authentication is not configured in this environment.",
  },
  th: {
    title: "ตั้งรหัสผ่านใหม่",
    subtitle: "กรอกรหัสผ่านใหม่ด้านล่างเพื่อเข้าใช้งานบัญชีของคุณอีกครั้ง",
    verifying: "กำลังตรวจสอบลิงก์รีเซ็ตรหัสผ่าน...",
    newPasswordLabel: "รหัสผ่านใหม่",
    confirmPasswordLabel: "ยืนยันรหัสผ่านใหม่",
    passwordPlaceholder: "อย่างน้อย 6 ตัวอักษร",
    submitButton: "บันทึกรหัสผ่านใหม่",
    updating: "กำลังอัปเดตรหัสผ่าน...",
    mismatchError: "รหัสผ่านทั้งสองช่องไม่ตรงกัน กรุณากรอกใหม่อีกครั้ง",
    tooShortError: "รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร",
    invalidTitle: "ลิงก์รีเซ็ตรหัสผ่านไม่ถูกต้องหรือหมดอายุแล้ว",
    invalidDesc:
      "ลิงก์นี้อาจหมดอายุหรือถูกใช้งานไปแล้ว กรุณากด \"ลืมรหัสผ่าน?\" ในหน้าเข้าสู่ระบบเพื่อขอลิงก์ใหม่",
    backHome: "กลับหน้าแรก",
    goPortfolio: "ไปที่พอร์ตโฟลิโอ",
    successTitle: "อัปเดตรหัสผ่านเรียบร้อยแล้ว!",
    successDesc:
      "ตั้งรหัสผ่านใหม่สำเร็จแล้ว กำลังพาคุณไปยังหน้าพอร์ตโฟลิโอ...",
    notConfigured: "ยังไม่ได้ตั้งค่าระบบยืนยันตัวตนบนคลาวด์ในสภาพแวดล้อมนี้",
  },
  ar: {
    title: "تعيين كلمة مرور جديدة",
    subtitle: "أدخل كلمة المرور الجديدة أدناه لاستعادة الوصول إلى حسابك.",
    verifying: "جارٍ التحقق من رابط إعادة التعيين...",
    newPasswordLabel: "كلمة المرور الجديدة",
    confirmPasswordLabel: "تأكيد كلمة المرور الجديدة",
    passwordPlaceholder: "6 أحرف على الأقل",
    submitButton: "تحديث كلمة المرور",
    updating: "جارٍ تحديث كلمة المرور...",
    mismatchError: "كلمتا المرور غير متطابقتين. يرجى إعادة الإدخال.",
    tooShortError: "يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.",
    invalidTitle: "رابط إعادة التعيين غير صالح أو منتهي الصلاحية",
    invalidDesc:
      "قد يكون هذا الرابط قد انتهت صلاحيته أو تم استخدامه بالفعل. يرجى طلب رابط جديد من نافذة تسجيل الدخول.",
    backHome: "العودة إلى الرئيسية",
    goPortfolio: "الانتقال إلى المحفظة",
    successTitle: "تم تحديث كلمة المرور!",
    successDesc:
      "تم تحديث كلمة المرور بنجاح. جارٍ توجيهك إلى محفظتك...",
    notConfigured: "المصادقة السحابية غير مُعدّة في هذه البيئة.",
  },
};

type PageStatus = "checking" | "ready" | "invalid" | "success";

export default function ResetPasswordPage() {
  const { locale } = useAppContext();
  const router = useRouter();
  const copy = RESET_COPY[locale];
  const isRtl = locale === "ar";
  const supabase = getSupabaseBrowserClient();

  const [status, setStatus] = useState<PageStatus>("checking");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      setStatus("invalid");
      return;
    }

    let active = true;

    // Check for explicit error params forwarded from /auth/callback or Supabase
    const searchParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(
      window.location.hash.replace(/^#/, "")
    );
    const urlError =
      searchParams.get("error") ||
      hashParams.get("error_description") ||
      hashParams.get("error");

    if (urlError) {
      setStatus("invalid");
      return;
    }

    // Listen for PASSWORD_RECOVERY / SIGNED_IN events from Supabase
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (
        (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") &&
        session
      ) {
        setStatus("ready");
      }
    });

    // Also check if a recovery session is already established (e.g. via /auth/callback)
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      if (data.session) {
        setStatus("ready");
      } else {
        // Give Supabase a brief moment to finish parsing any URL hash before marking invalid
        setTimeout(() => {
          if (!active) return;
          supabase.auth.getSession().then(({ data: retryData }) => {
            if (!active) return;
            setStatus(retryData.session ? "ready" : "invalid");
          });
        }, 600);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  // Update the user's password via Supabase Auth
  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setError(null);

    if (newPassword.length < 6) {
      setError(copy.tooShortError);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError(copy.mismatchError);
      return;
    }

    setLoading(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (updateError) {
        setError(updateError.message);
      } else {
        setStatus("success");
        setTimeout(() => {
          router.replace("/portfolio");
        }, 1800);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update password"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      dir={isRtl ? "rtl" : "ltr"}
      className="flex min-h-[75vh] items-center justify-center bg-slate-950 px-4 py-12"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl sm:p-8">
        {!supabase ? (
          <div className="space-y-4 text-center">
            <p className="text-sm text-amber-300">{copy.notConfigured}</p>
            <Link
              href="/"
              className="inline-block rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              {copy.backHome}
            </Link>
          </div>
        ) : status === "checking" ? (
          <div className="py-6 text-center">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
            <p className="text-sm text-slate-300">{copy.verifying}</p>
          </div>
        ) : status === "invalid" ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-rose-500/30 bg-rose-500/10 text-xl text-rose-400">
              !
            </div>
            <h1 className="text-lg font-bold text-white">
              {copy.invalidTitle}
            </h1>
            <p className="text-xs leading-relaxed text-slate-400">
              {copy.invalidDesc}
            </p>
            <div className="pt-2">
              <Link
                href="/"
                className="inline-block w-full rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                {copy.backHome}
              </Link>
            </div>
          </div>
        ) : status === "success" ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-xl text-emerald-400">
              ✓
            </div>
            <h1 className="text-lg font-bold text-white">
              {copy.successTitle}
            </h1>
            <p className="text-xs leading-relaxed text-slate-400">
              {copy.successDesc}
            </p>
            <div className="pt-2">
              <Link
                href="/portfolio"
                className="inline-block w-full rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                {copy.goPortfolio}
              </Link>
            </div>
          </div>
        ) : (
          <>
            <h1 className="text-xl font-bold text-white">{copy.title}</h1>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              {copy.subtitle}
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="new-password"
                  className="mb-1 block text-xs font-medium text-slate-300"
                >
                  {copy.newPasswordLabel}
                </label>
                <input
                  id="new-password"
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder={copy.passwordPlaceholder}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-password"
                  className="mb-1 block text-xs font-medium text-slate-300"
                >
                  {copy.confirmPasswordLabel}
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={copy.passwordPlaceholder}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              {error && (
                <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
              >
                {loading ? copy.updating : copy.submitButton}
              </button>
            </form>
          </>
        )}
      </div>
    </main>
  );
}
