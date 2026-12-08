"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  UtensilsCrossed,
  Dumbbell,
  FolderTree,
  Flame,
  TicketPercent,
  Award,
  Images,
  SlidersHorizontal,
  MapPin,
  Settings,
  ShoppingBag,
  MessageSquareHeart,
  Users,
  UserCheck,
  ShieldCheck,
  KeyRound,
  Globe,
  Menu,
  X,
  LogIn,
  LogOut,
} from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { LionLogo } from "./LionLogo";
import { dict } from "@/lib/i18n";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, toggleLocale, user, authLoading, logout } = useAdmin();
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = dict[locale];

  const isSuperAdmin = Boolean(
    user &&
      (user.email?.toLowerCase() === "lion@admin.com" ||
        user.role === "SUPER_ADMIN")
  );
  const isAuthRoute = pathname === "/auth";

  useEffect(() => {
    if (authLoading) return;
    if (!isSuperAdmin && !isAuthRoute) {
      router.replace("/auth");
    }
  }, [authLoading, isSuperAdmin, isAuthRoute, router]);

  if (!isAuthRoute && (authLoading || !isSuperAdmin)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#070A07] text-[#E5EAE5]">
        <div className="flex flex-col items-center gap-3">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-[#D9FF00]/30 border-t-[#D9FF00]" />
          <p className="text-xs font-bold text-[#94A394]">
            {locale === "ar" ? "جاري التحقق من صلاحية الدخول..." : "Verifying Super Admin access..."}
          </p>
        </div>
      </div>
    );
  }

  if (isAuthRoute && !isSuperAdmin) {
    return (
      <div className="min-h-screen flex flex-col bg-[#070A07] text-[#E5EAE5]">
        <header className="flex items-center justify-between border-b border-[#1F2B1F] bg-[#0B0F0B]/90 px-6 py-3">
          <LionLogo />
          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#243424] bg-[#111611] px-3.5 py-1.5 text-xs font-bold text-[#D9FF00] hover:bg-[#161E16] transition cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{locale === "en" ? "العربية" : "English"}</span>
          </button>
        </header>
        <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
          {children}
        </main>
      </div>
    );
  }

  const NAV_GROUPS = [
    {
      title: { en: "Command Center", ar: "لوحة القيادة" },
      items: [
        { href: "/", label: t.navOverview, icon: LayoutDashboard },
        { href: "/orders", label: t.navOrders, icon: ShoppingBag },
        { href: "/reviews", label: t.navReviews, icon: MessageSquareHeart },
      ],
    },
    {
      title: { en: "Catalog & Kitchen", ar: "الكتالوج والمطبخ" },
      items: [
        { href: "/products", label: t.navProducts, icon: Package },
        {
          href: "/products?vertical=healthy_meals",
          label: t.navMeals,
          icon: UtensilsCrossed,
        },
        {
          href: "/products?vertical=equipment",
          label: t.navEquipment,
          icon: Dumbbell,
        },
        { href: "/categories", label: t.navCategories, icon: FolderTree },
        { href: "/offers", label: t.navOffers, icon: Flame },
        { href: "/coupons", label: t.navCoupons, icon: TicketPercent },
        { href: "/brands", label: t.navBrands, icon: Award },
      ],
    },
    {
      title: { en: "Storefront & Visibility", ar: "الواجهة والتحكم بالظهور" },
      items: [
        { href: "/carousels", label: t.navCarousels, icon: Images },
        { href: "/sliders", label: t.navSliders, icon: SlidersHorizontal },
        { href: "/branches", label: t.navBranches, icon: MapPin },
        { href: "/settings", label: t.navSettings, icon: Settings },
      ],
    },
    {
      title: { en: "Access & Security", ar: "الحسابات والأمان" },
      items: [
        {
          href: "/customers",
          label: locale === "ar" ? "العملاء" : "Customers",
          icon: UserCheck,
        },
        { href: "/users", label: t.navUsers, icon: Users },
        { href: "/roles", label: t.navRoles, icon: ShieldCheck },
        {
          href: "/password-resets",
          label: t.navPasswordResets,
          icon: KeyRound,
        },
        { href: "/auth", label: t.navAuth, icon: LogIn },
      ],
    },
  ];

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#0B0F0B] border-e border-[#1F2B1F]">
      <div className="flex items-center justify-between border-b border-[#1F2B1F] px-4 py-4">
        <Link href="/" onClick={() => setMobileOpen(false)}>
          <LionLogo />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-[#94A394] hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.title.en}>
            <p className="px-3 mb-2 text-[10px] font-extrabold uppercase tracking-wider text-[#667766]">
              {group.title[locale]}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const baseHref = item.href.split("?")[0];
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : (pathname === baseHref ||
                        pathname.startsWith(`${baseHref}/`)) &&
                      !item.href.includes("?");
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold transition-all duration-150 ${
                      isActive
                        ? "bg-[#D9FF00] text-[#070A07] shadow-[0_0_20px_rgba(217,255,0,0.2)]"
                        : "text-[#C2CEC2] hover:bg-[#161E16] hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-[#1F2B1F] p-4 space-y-2">
        {user ? (
          <div className="flex items-center justify-between rounded-xl border border-[#1F2B1F] bg-[#111611] px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-white">
                {user.fullName || user.email}
              </p>
              <p className="truncate text-[10px] text-[#D9FF00]">
                {user.provider} • {user.role}
              </p>
            </div>
            <button
              type="button"
              onClick={logout}
              title={t.signOut}
              className="rounded-lg p-1.5 text-[#94A394] hover:bg-red-500/10 hover:text-red-400"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <Link
            href="/auth"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#243424] bg-[#111611] px-3 py-2.5 text-xs font-bold text-[#D9FF00] hover:border-[#D9FF00] transition"
          >
            <LogIn className="h-4 w-4" />
            <span>{t.signIn}</span>
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#070A07] text-[#E5EAE5]">
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        <SidebarContent />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-68 h-full">
            <SidebarContent />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#1F2B1F] bg-[#0B0F0B]/90 backdrop-blur-md px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-xl border border-[#1F2B1F] bg-[#111611] p-2 text-white"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="lg:hidden">
              <LionLogo compact />
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-bold text-[#94A394]">
                {t.brandName} — {t.controlPanel}
              </p>
              <p className="text-[11px] text-[#667766]">{t.slogan}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleLocale}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#243424] bg-[#111611] px-3.5 py-1.5 text-xs font-bold text-[#D9FF00] hover:bg-[#161E16] transition"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{locale === "en" ? "العربية" : "English"}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
