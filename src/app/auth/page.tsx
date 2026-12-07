"use client";

import React, { useState } from "react";
import { Lock, Mail, User, ShieldCheck, KeyRound } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import { SectionHeader, Field, inputCls } from "@/components/ui/Controls";

export default function AuthPage() {
  const {
    locale,
    user,
    loginAsSuperAdmin,
    loginWithEmail,
    registerWithEmail,
    loginWithOAuth,
    logout,
    notify,
  } = useAdmin();
  const t = dict[locale];

  const [mode, setMode] = useState<"superadmin" | "login" | "register" | "forgot">(
    "superadmin"
  );
  const [email, setEmail] = useState("superadmin@lionfitness.eg");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === "superadmin") {
        await loginAsSuperAdmin(email, password);
      } else if (mode === "login") {
        await loginWithEmail(email, password);
      } else if (mode === "register") {
        await registerWithEmail(email, password, fullName);
      } else if (mode === "forgot") {
        await apiFetch("/password-resets", {
          method: "POST",
          body: JSON.stringify({ email, fullName, phone, note }),
        });
        notify(
          locale === "ar"
            ? "تم إرسال طلب استعادة كلمة المرور للمديرين بنجاح"
            : "Password reset request sent to Admins"
        );
        setMode("login");
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : "Auth failed", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto">
      <SectionHeader
        title={
          locale === "ar"
            ? "تسجيل دخول السوبر أدمن والحسابات"
            : "Super Admin & OAuth Sign In"
        }
        subtitle={
          locale === "ar"
            ? "دخول المدير العام لإدارة الصلاحيات والمستخدمين أو تسجيل الدخول عبر Google و Facebook"
            : "Sign in as Super Admin to manage roles & users, or authenticate with Google / Facebook."
        }
      />

      {user ? (
        <div className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#D9FF00] text-[#070A07] font-black uppercase">
              {(user.fullName || user.email)[0]}
            </div>
            <div>
              <p className="text-base font-black text-white">
                {user.fullName || user.email}
              </p>
              <p className="text-xs text-[#94A394]" dir="ltr">
                {user.email}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#D9FF00]">
            <ShieldCheck className="h-4 w-4" />
            <span>
              {user.provider} • {user.role}
            </span>
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full rounded-full border border-red-500/40 bg-red-950/30 py-2.5 text-xs font-bold text-red-300 hover:bg-red-900/40 transition"
          >
            {t.signOut}
          </button>
        </div>
      ) : (
        <div className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-6 space-y-6">
          {/* Mode Tabs */}
          <div className="grid grid-cols-3 rounded-2xl bg-[#070A07] p-1 border border-[#1F2B1F] gap-1">
            <button
              type="button"
              onClick={() => {
                setMode("superadmin");
                setEmail("superadmin@lionfitness.eg");
              }}
              className={`rounded-xl py-2 text-[11px] font-black transition ${
                mode === "superadmin"
                  ? "bg-[#D9FF00] text-[#070A07]"
                  : "text-[#94A394] hover:text-white"
              }`}
            >
              {locale === "ar" ? "سوبر أدمن" : "Super Admin"}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setEmail("");
              }}
              className={`rounded-xl py-2 text-[11px] font-black transition ${
                mode === "login"
                  ? "bg-[#D9FF00] text-[#070A07]"
                  : "text-[#94A394] hover:text-white"
              }`}
            >
              {locale === "ar" ? "دخول" : "Sign In"}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setEmail("");
              }}
              className={`rounded-xl py-2 text-[11px] font-black transition ${
                mode === "register"
                  ? "bg-[#D9FF00] text-[#070A07]"
                  : "text-[#94A394] hover:text-white"
              }`}
            >
              {locale === "ar" ? "تسجيل" : "Register"}
            </button>
          </div>

          {mode === "superadmin" && (
            <div className="rounded-2xl border border-[#D9FF00]/30 bg-[#0B3D1C]/30 p-3.5 text-xs text-[#E5EAE5]">
              <p className="font-black text-[#D9FF00]">
                {locale === "ar"
                  ? "بيانات السوبر أدمن الافتراضية:"
                  : "Default Super Admin Credentials:"}
              </p>
              <p className="mt-1 text-[11px] text-[#C2CEC2]" dir="ltr">
                Email: <code>superadmin@lionfitness.eg</code> • Password:{" "}
                <code>LionSuperAdmin123!</code>
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {(mode === "register" || mode === "forgot") && (
              <Field label={locale === "ar" ? "الاسم الكامل" : "Full Name"}>
                <div className="relative">
                  <User className="absolute start-3 top-3 h-4 w-4 text-[#667766]" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ahmed Hassan"
                    className={`${inputCls} ps-10`}
                  />
                </div>
              </Field>
            )}

            <Field label={locale === "ar" ? "البريد الإلكتروني *" : "Email *"}>
              <div className="relative">
                <Mail className="absolute start-3 top-3 h-4 w-4 text-[#667766]" />
                <input
                  type="email"
                  dir="ltr"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@lionfitness.eg"
                  className={`${inputCls} ps-10`}
                />
              </div>
            </Field>

            {mode === "forgot" ? (
              <>
                <Field label={locale === "ar" ? "رقم الهاتف" : "Phone"}>
                  <input
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="010 80 535726"
                    className={inputCls}
                  />
                </Field>
                <Field label={locale === "ar" ? "ملاحظة" : "Note"}>
                  <input
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={
                      locale === "ar"
                        ? "نسيت كلمة المرور لحسابي..."
                        : "Forgot my account password..."
                    }
                    className={inputCls}
                  />
                </Field>
              </>
            ) : (
              <Field label={locale === "ar" ? "كلمة المرور *" : "Password *"}>
                <div className="relative">
                  <Lock className="absolute start-3 top-3 h-4 w-4 text-[#667766]" />
                  <input
                    type="password"
                    dir="ltr"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`${inputCls} ps-10`}
                  />
                </div>
              </Field>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-[#D9FF00] py-3 text-xs font-black uppercase tracking-wider text-[#070A07] hover:bg-[#e5ff4d] disabled:opacity-60 transition"
            >
              {submitting
                ? "..."
                : mode === "superadmin"
                  ? locale === "ar"
                    ? "دخول السوبر أدمن"
                    : "Sign In as Super Admin"
                  : mode === "forgot"
                    ? locale === "ar"
                      ? "إرسال طلب استعادة كلمة المرور"
                      : "Send Reset Password Request"
                    : mode === "login"
                      ? locale === "ar"
                        ? "دخول"
                        : "Sign In"
                      : locale === "ar"
                        ? "إنشاء حساب"
                        : "Create Account"}
            </button>
          </form>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() =>
                setMode(mode === "forgot" ? "login" : "forgot")
              }
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#94A394] hover:text-[#D9FF00]"
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>
                {mode === "forgot"
                  ? locale === "ar"
                    ? "العودة لتسجيل الدخول"
                    : "Back to Sign In"
                  : locale === "ar"
                    ? "نسيت كلمة المرور؟ أرسل طلباً للإدارة"
                    : "Forgot password? Submit reset request"}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-bold uppercase text-[#667766]">
            <div className="h-px flex-1 bg-[#1F2B1F]" />
            <span>{locale === "ar" ? "أو عبر" : "OR WITH"}</span>
            <div className="h-px flex-1 bg-[#1F2B1F]" />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => loginWithOAuth("google")}
              className="flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-black text-[#070A07] hover:bg-[#E5EAE5] transition"
            >
              <span>
                {locale === "ar" ? "دخول Google" : "Google"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => loginWithOAuth("facebook")}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#1877F2] px-4 py-2.5 text-xs font-black text-white hover:bg-[#166FE5] transition"
            >
              <span>
                {locale === "ar" ? "دخول Facebook" : "Facebook"}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
