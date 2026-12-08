"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { apiFetch, getStoredToken, setStoredToken } from "@/lib/api";

export type Locale = "en" | "ar";

export interface AdminUser {
  id: string;
  email: string;
  fullName?: string | null;
  avatarUrl?: string | null;
  provider: "EMAIL" | "GOOGLE" | "FACEBOOK";
  role: "CUSTOMER" | "ADMIN" | "SUPER_ADMIN";
}

interface ToastMessage {
  id: number;
  type: "success" | "error";
  text: string;
}

interface AdminContextValue {
  locale: Locale;
  dir: "ltr" | "rtl";
  toggleLocale: () => void;
  user: AdminUser | null;
  authLoading: boolean;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  loginAsSuperAdmin: (email: string, password: string) => Promise<void>;
  registerWithEmail: (
    email: string,
    password: string,
    fullName?: string
  ) => Promise<void>;
  loginWithOAuth: (provider: "google" | "facebook") => Promise<void>;
  logout: () => void;
  notify: (text: string, type?: "success" | "error") => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

const LOCALE_KEY = "lf_admin_locale";

export function AdminProvider({
  children,
  initialLocale = "en",
}: {
  children: React.ReactNode;
  initialLocale?: Locale;
}) {
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dir = locale === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    const hasCookie = document.cookie
      .split(";")
      .some((c) => c.trim().startsWith("lf_admin_locale="));
    const saved = localStorage.getItem(LOCALE_KEY);
    if (!hasCookie && (saved === "ar" || saved === "en")) {
      setLocale(saved);
      document.cookie = `lf_admin_locale=${saved}; path=/; max-age=31536000; SameSite=Lax`;
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
    try {
      localStorage.setItem(LOCALE_KEY, locale);
      document.cookie = `lf_admin_locale=${locale}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {}
  }, [locale, dir]);

  const notify = (text: string, type: "success" | "error" = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  };

  useEffect(() => {
    const initAuth = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const code = params.get("code");
        if (code) {
          const data = await apiFetch<{
            user: AdminUser;
            session: { access_token: string };
          }>("/auth/oauth/exchange", {
            method: "POST",
            body: JSON.stringify({ code }),
          });
          setStoredToken(data.session.access_token);
          setUser(data.user);
          window.history.replaceState({}, "", window.location.pathname);
          notify("Signed in successfully");
          return;
        }

        const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
        const hashToken = hash.get("access_token");
        if (hashToken) {
          setStoredToken(hashToken);
          window.history.replaceState({}, "", window.location.pathname);
        }

        const token = getStoredToken();
        if (token) {
          const me = await apiFetch<AdminUser>("/auth/me");
          setUser(me);
        }
      } catch {
        setStoredToken(null);
      } finally {
        setAuthLoading(false);
      }
    };
    initAuth();
  }, []);

  const loginWithEmail = async (email: string, password: string) => {
    const res = await apiFetch<{
      user: AdminUser;
      session: { access_token: string };
    }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setStoredToken(res.session.access_token);
    setUser(res.user);
    notify(locale === "ar" ? "تم تسجيل الدخول بنجاح" : "Welcome back to Lion Fitness Control Panel");
  };

  const loginAsSuperAdmin = async (email: string, password: string) => {
    const res = await apiFetch<{
      user: AdminUser;
      session: { access_token: string };
    }>("/auth/admin-login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setStoredToken(res.session.access_token);
    setUser(res.user);
    notify(
      locale === "ar"
        ? "تم تسجيل الدخول كمدير عام (Super Admin)"
        : "Signed in as Super Admin"
    );
  };

  const registerWithEmail = async (
    email: string,
    password: string,
    fullName?: string
  ) => {
    const res = await apiFetch<{
      user: AdminUser | null;
      session: { access_token: string } | null;
      requiresEmailConfirmation: boolean;
    }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, fullName }),
    });
    if (res.session?.access_token && res.user) {
      setStoredToken(res.session.access_token);
      setUser(res.user);
      notify("Account created and signed in");
    } else {
      notify("Account created — check your email to confirm");
    }
  };

  const loginWithOAuth = async (provider: "google" | "facebook") => {
    const redirectTo = `${window.location.origin}/auth`;
    const res = await apiFetch<{ url: string }>(
      `/auth/oauth/${provider}?redirectTo=${encodeURIComponent(redirectTo)}`
    );
    window.location.href = res.url;
  };

  const logout = () => {
    setStoredToken(null);
    setUser(null);
    notify("Logged out");
  };

  const toggleLocale = () => {
    setLocale((prev) => {
      const next: Locale = prev === "en" ? "ar" : "en";
      localStorage.setItem(LOCALE_KEY, next);
      return next;
    });
  };

  return (
    <AdminContext.Provider
      value={{
        locale,
        dir,
        toggleLocale,
        user,
        authLoading,
        loginWithEmail,
        loginAsSuperAdmin,
        registerWithEmail,
        loginWithOAuth,
        logout,
        notify,
      }}
    >
      {children}
      {/* Toast Stack */}
      <div className="fixed bottom-5 end-5 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`rounded-xl border px-4 py-3 text-xs font-bold shadow-2xl backdrop-blur-md ${
              t.type === "error"
                ? "border-red-500/40 bg-red-950/90 text-red-200"
                : "border-[#D9FF00]/40 bg-[#111611]/95 text-[#D9FF00]"
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside AdminProvider");
  return ctx;
}
