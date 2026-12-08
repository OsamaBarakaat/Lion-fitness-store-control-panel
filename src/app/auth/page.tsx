"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, ShieldCheck } from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import { Field, inputCls } from "@/components/ui/Controls";

export default function AuthPage() {
  const router = useRouter();
  const { locale, user, loginAsSuperAdmin, logout, notify } = useAdmin();
  const t = dict[locale];
  const isAr = locale === "ar";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isSuperAdmin = Boolean(
    user &&
      (user.email?.toLowerCase() === "lion@admin.com" ||
        user.role === "SUPER_ADMIN")
  );

  useEffect(() => {
    if (isSuperAdmin) {
      router.replace("/");
    }
  }, [isSuperAdmin, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await loginAsSuperAdmin(email.trim(), password);
      router.replace("/");
    } catch (err) {
      notify(
        err instanceof Error
          ? err.message
          : isAr
          ? "بيانات الدخول غير صحيحة"
          : "Invalid Super Admin credentials",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (user && isSuperAdmin) {
    return (
      <div className="w-full max-w-md rounded-3xl border border-[#1F2B1F] bg-[#111611] p-6 space-y-4">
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
          <span>{user.role}</span>
        </div>
        <button
          type="button"
          onClick={logout}
          className="w-full rounded-full border border-red-500/40 bg-red-950/30 py-2.5 text-xs font-bold text-red-300 hover:bg-red-900/40 transition cursor-pointer"
        >
          {t.signOut}
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md rounded-3xl border border-[#1F2B1F] bg-[#111611] p-7 space-y-6 shadow-2xl">
      <div className="space-y-1.5 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D9FF00]/15 border border-[#D9FF00]/40 text-[#D9FF00]">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-black text-white pt-2">
          {isAr ? "تسجيل دخول السوبر أدمن" : "Super Admin Sign In"}
        </h1>
        <p className="text-xs text-[#94A394]">
          {isAr
            ? "الدخول للوحة التحكم متاح لحساب السوبر أدمن المصرّح له فقط"
            : "Control Panel access is restricted to the authorized Super Admin account"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label={isAr ? "البريد الإلكتروني" : "Email"}>
          <div className="relative">
            <Mail className="h-4 w-4 text-[#94A394] absolute top-1/2 -translate-y-1/2 start-3.5" />
            <input
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="lion@admin.com"
              className={`${inputCls} ps-10`}
            />
          </div>
        </Field>

        <Field label={isAr ? "كلمة المرور" : "Password"}>
          <div className="relative">
            <Lock className="h-4 w-4 text-[#94A394] absolute top-1/2 -translate-y-1/2 start-3.5" />
            <input
              type="password"
              required
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={`${inputCls} ps-10`}
            />
          </div>
        </Field>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-[#D9FF00] hover:bg-white text-[#070A07] py-3 text-sm font-black transition cursor-pointer disabled:opacity-50"
        >
          {submitting
            ? isAr
              ? "جاري تسجيل الدخول..."
              : "Signing in..."
            : isAr
            ? "دخول لوحة التحكم"
            : "Sign In to Control Panel"}
        </button>
      </form>
    </div>
  );
}
