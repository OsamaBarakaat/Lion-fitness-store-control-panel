"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  UtensilsCrossed,
  Dumbbell,
  FolderTree,
  Flame,
  MapPin,
  Images,
  SlidersHorizontal,
  ShoppingBag,
  ArrowUpRight,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { SectionHeader, ToggleSwitch } from "@/components/ui/Controls";
import {
  ChartOrder,
  ChartProduct,
  DashboardCharts,
} from "@/components/DashboardCharts";

interface StorefrontSummary {
  settings: {
    showPreloader?: boolean;
    showHeroCarousel: boolean;
    showAnnouncementSlider: boolean;
    showPromoPosters: boolean;
    showTopOffers: boolean;
    showGoalStacks: boolean;
    showBranchSection: boolean;
  };
  products: ChartProduct[];
  categories: unknown[];
  brands: unknown[];
  offers: unknown[];
  branches: unknown[];
  heroSlides: unknown[];
  sliders: unknown[];
}

export default function DashboardPage() {
  const { locale, notify } = useAdmin();
  const [data, setData] = useState<StorefrontSummary | null>(null);
  const [orders, setOrders] = useState<ChartOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setError(null);
      const [home, orderList] = await Promise.all([
        apiFetch<StorefrontSummary>("/storefront/home"),
        apiFetch<ChartOrder[]>("/orders").catch(() => []),
      ]);
      setData(home);
      setOrders(orderList);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Cannot reach backend API at http://localhost:4000/api"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleSetting = async (
    key: keyof StorefrontSummary["settings"],
    val: boolean
  ) => {
    try {
      await apiFetch("/settings", {
        method: "PATCH",
        body: JSON.stringify({ [key]: val }),
      });
      setData((prev) =>
        prev
          ? { ...prev, settings: { ...prev.settings, [key]: val } }
          : prev
      );
      notify(
        locale === "ar" ? "تم تحديث الظهور بنجاح" : "Storefront visibility updated"
      );
    } catch (e) {
      notify(e instanceof Error ? e.message : "Update failed", "error");
    }
  };

  const supplementsCount =
    data?.products.filter((p) => p.vertical === "supplements").length ?? 0;
  const mealsCount =
    data?.products.filter((p) => p.vertical === "healthy_meals").length ?? 0;
  const equipmentCount =
    data?.products.filter((p) => p.vertical === "equipment").length ?? 0;

  const cards = [
    {
      label: { en: "Supplements", ar: "المكملات" },
      value: supplementsCount,
      href: "/products?vertical=supplements",
      icon: Package,
    },
    {
      label: { en: "Healthy Meals", ar: "الوجبات الصحية" },
      value: mealsCount,
      href: "/products?vertical=healthy_meals",
      icon: UtensilsCrossed,
    },
    {
      label: { en: "Equipment", ar: "المعدات" },
      value: equipmentCount,
      href: "/products?vertical=equipment",
      icon: Dumbbell,
    },
    {
      label: { en: "Categories", ar: "الأقسام" },
      value: data?.categories.length ?? 0,
      href: "/categories",
      icon: FolderTree,
    },
    {
      label: { en: "Bundles & Offers", ar: "الباقات والعروض" },
      value: data?.offers.length ?? 0,
      href: "/offers",
      icon: Flame,
    },
    {
      label: { en: "Hero Carousel Slides", ar: "صور الكاروسيل" },
      value: data?.heroSlides.length ?? 0,
      href: "/carousels",
      icon: Images,
    },
    {
      label: { en: "Branches", ar: "الفروع" },
      value: data?.branches.length ?? 0,
      href: "/branches",
      icon: MapPin,
    },
    {
      label: { en: "Orders", ar: "الطلبات" },
      value: orders.length,
      href: "/orders",
      icon: ShoppingBag,
    },
  ];

  return (
    <div className="space-y-8">
      <SectionHeader
        title={
          locale === "ar"
            ? "مركز تحكم لايون فيتنس ستور"
            : "Lion Fitness Store Command Center"
        }
        subtitle={
          locale === "ar"
            ? "تحكم كامل في المنتجات، الوجبات، المعدات، الكاروسيل، السلايدر، الفروع والتواصل"
            : "Manage every product, meal, equipment spec, category, bundle, carousel, slider visibility, branch & social link."
        }
        action={
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="rounded-full border border-[#243424] bg-[#111611] px-4 py-2 text-xs font-bold text-[#D9FF00] hover:border-[#D9FF00] disabled:opacity-50 transition"
          >
            {loading
              ? locale === "ar"
                ? "جاري التحديث..."
                : "Refreshing..."
              : locale === "ar"
                ? "تحديث البيانات"
                : "Refresh Live Data"}
          </button>
        }
      />

      {error && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-950/30 p-4 text-xs text-amber-200">
          <div>
            <p className="font-bold">
              {locale === "ar"
                ? "تعذر الاتصال بقاعدة البيانات:"
                : "Backend API Connection Notice:"}
            </p>
            <p className="mt-1 opacity-90">{error}</p>
          </div>
          <button
            type="button"
            onClick={load}
            className="shrink-0 rounded-full bg-amber-400 px-4 py-1.5 text-xs font-black text-[#070A07] hover:bg-amber-300"
          >
            {locale === "ar" ? "إعادة المحاولة" : "Retry"}
          </button>
        </div>
      )}

      {/* KPI Grid — Skeleton while loading instead of 0 */}
      {loading ? (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl border border-[#1F2B1F] bg-[#111611] p-5 space-y-4 animate-pulse"
              >
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-xl bg-[#161E16]" />
                  <div className="h-4 w-4 rounded bg-[#161E16]" />
                </div>
                <div className="space-y-2">
                  <div className="h-7 w-14 rounded-lg bg-[#161E16]" />
                  <div className="h-3 w-24 rounded-full bg-[#161E16]" />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-72 rounded-3xl border border-[#1F2B1F] bg-[#111611] p-6 animate-pulse space-y-4"
              >
                <div className="h-4 w-36 rounded-full bg-[#161E16]" />
                <div className="h-36 rounded-2xl bg-[#0B0F0B]" />
                <div className="h-3 w-full rounded-full bg-[#161E16]" />
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {cards.map((c) => {
              const Icon = c.icon;
              return (
                <Link
                  key={c.href}
                  href={c.href}
                  className="group rounded-2xl border border-[#1F2B1F] bg-[#111611] p-5 transition hover:border-[#D9FF00]/60 hover:bg-[#161E16]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B3D1C]/60 text-[#D9FF00]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-[#667766] group-hover:text-[#D9FF00]" />
                  </div>
                  <p className="mt-4 text-2xl font-black text-white">
                    {c.value}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-[#94A394]">
                    {c.label[locale]}
                  </p>
                </Link>
              );
            })}
          </div>

          {/* Interactive Analytics Charts */}
          {data && (
            <DashboardCharts products={data.products} orders={orders} />
          )}
        </>
      )}

      {/* Live Storefront Visibility Switches */}
      {!loading && data?.settings && (
        <div className="rounded-3xl border border-[#1F2B1F] bg-[#0B0F0B] p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <SlidersHorizontal className="h-5 w-5 text-[#D9FF00]" />
              <h2 className="text-lg font-black text-white">
                {locale === "ar"
                  ? "التحكم السريع في ظهور السلايدر والأقسام للمستخدم"
                  : "Quick Storefront & Slider Visibility Controls"}
              </h2>
            </div>
            <Link
              href="/sliders"
              className="text-xs font-bold text-[#D9FF00] hover:underline"
            >
              {locale === "ar" ? "إدارة السلايدر" : "Manage Sliders →"}
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <ToggleSwitch
              checked={data.settings.showPreloader ?? true}
              onChange={(v) => toggleSetting("showPreloader", v)}
              label={
                locale === "ar"
                  ? "إظهار شاشة التحميل (Preloader)"
                  : "Show Homepage Preloader Animation"
              }
              description={
                locale === "ar"
                  ? "شاشة اللوجو باللون الأصفر في الصفحة الرئيسية أثناء تحميل المنتجات"
                  : "Full-screen brand logo splash that animates into the header on homepage load"
              }
            />
            <ToggleSwitch
              checked={data.settings.showAnnouncementSlider}
              onChange={(v) => toggleSetting("showAnnouncementSlider", v)}
              label={
                locale === "ar"
                  ? "إظهار شريط السلايدر المتحرك (Marquee Slider)"
                  : "Show Announcement / Marquee Slider to Users"
              }
              description={
                locale === "ar"
                  ? "تحكم فوري في ظهور أو إخفاء السلايدر للزوار"
                  : "Toggle ON to display the slider on the website, OFF to hide it completely"
              }
            />
            <ToggleSwitch
              checked={data.settings.showHeroCarousel}
              onChange={(v) => toggleSetting("showHeroCarousel", v)}
              label={
                locale === "ar"
                  ? "إظهار كاروسيل الصور الرئيسي"
                  : "Show Hero Image Carousel"
              }
              description={
                locale === "ar"
                  ? "سلايدر البانر الرئيسي في أعلى الصفحة"
                  : "Main full-width hero carousel at the top of the homepage"
              }
            />
            <ToggleSwitch
              checked={data.settings.showTopOffers}
              onChange={(v) => toggleSetting("showTopOffers", v)}
              label={
                locale === "ar"
                  ? "إظهار قسم أقوى العروض"
                  : "Show Top Offers & Deals Section"
              }
            />
            <ToggleSwitch
              checked={data.settings.showGoalStacks}
              onChange={(v) => toggleSetting("showGoalStacks", v)}
              label={
                locale === "ar"
                  ? "إظهار باقات الأهداف (تضخيم / تنشيف)"
                  : "Show Goal Stacks (Bulk / Cut / Strength)"
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}
