"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, Eye, EyeOff } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import {
  ConfirmDialog,
  SectionHeader,
  ToggleSwitch,
} from "@/components/ui/Controls";
import { SliderPayload } from "@/components/forms/SliderForm";

interface SiteSettings {
  showPreloader: boolean;
  showHeroCarousel: boolean;
  showAnnouncementSlider: boolean;
  showPromoPosters: boolean;
  showCategoriesCarousel: boolean;
  showTopOffers: boolean;
  showGoalStacks: boolean;
  showKitchenSpotlight: boolean;
  showEquipmentSpotlight: boolean;
  showNewArrivals: boolean;
  showBrandsSection: boolean;
  showBranchSection: boolean;
}

export default function SlidersPage() {
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const [sliders, setSliders] = useState<SliderPayload[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SliderPayload | null>(null);

  const load = async () => {
    const [sList, st] = await Promise.all([
      apiFetch<SliderPayload[]>("/sliders?includeHidden=true"),
      apiFetch<SiteSettings>("/settings"),
    ]);
    setSliders(sList);
    setSettings(st);
  };

  useEffect(() => {
    load().catch((e) => notify(e.message, "error"));
  }, []);

  const updateToggle = async (key: keyof SiteSettings, value: boolean) => {
    await apiFetch("/settings", {
      method: "PATCH",
      body: JSON.stringify({ [key]: value }),
    });
    setSettings((prev) => (prev ? { ...prev, [key]: value } : prev));
    notify(locale === "ar" ? "تم تحديث الظهور" : "Visibility updated");
  };

  const toggleItemVis = async (s: SliderPayload) => {
    await apiFetch(`/sliders/${s.id}`, {
      method: "PATCH",
      body: JSON.stringify({ isVisible: !s.isVisible }),
    });
    load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget?.id) return;
    await apiFetch(`/sliders/${deleteTarget.id}`, { method: "DELETE" });
    notify(locale === "ar" ? "تم الحذف بنجاح" : "Deleted");
    setDeleteTarget(null);
    load();
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        title={t.slidersTitle}
        subtitle={t.slidersSub}
        action={
          <Link
            href="/sliders/new"
            className="inline-flex items-center gap-2 rounded-full bg-[#D9FF00] px-5 py-2.5 text-xs font-black text-[#070A07]"
          >
            <Plus className="h-4 w-4" />
            <span>{t.addSlider}</span>
          </Link>
        }
      />

      {settings && (
        <div className="rounded-3xl border border-[#1F2B1F] bg-[#0B0F0B] p-6 space-y-4">
          <h2 className="text-base font-black text-[#D9FF00]">
            {locale === "ar"
              ? "التحكم العام في ظهور السلايدر والأقسام للمستخدم"
              : "Master Visibility Switches (Appear / Hide for Users)"}
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <ToggleSwitch
              checked={settings.showPreloader ?? true}
              onChange={(v) => updateToggle("showPreloader", v)}
              label={
                locale === "ar"
                  ? "إظهار شاشة التحميل (Preloader)"
                  : "Show Homepage Preloader Screen"
              }
              description={
                locale === "ar"
                  ? "شاشة اللوجو باللون الأصفر في الصفحة الرئيسية أثناء تحميل المنتجات"
                  : "Full-screen brand logo splash on homepage while products load"
              }
            />
            <ToggleSwitch
              checked={settings.showAnnouncementSlider}
              onChange={(v) => updateToggle("showAnnouncementSlider", v)}
              label={
                locale === "ar"
                  ? "إظهار شريط السلايدر المتحرك"
                  : "Show Announcement / Marquee Slider"
              }
              description={
                locale === "ar"
                  ? "التحكم الرئيسي: عند الإيقاف يختفي السلايدر تماماً عن المستخدم"
                  : "Master switch: if OFF, the slider will NOT appear to users"
              }
            />
            <ToggleSwitch
              checked={settings.showHeroCarousel}
              onChange={(v) => updateToggle("showHeroCarousel", v)}
              label={
                locale === "ar"
                  ? "إظهار كاروسيل الصور الرئيسي"
                  : "Show Hero Carousel"
              }
            />
            <ToggleSwitch
              checked={settings.showPromoPosters}
              onChange={(v) => updateToggle("showPromoPosters", v)}
              label={
                locale === "ar"
                  ? "إظهار البوسترات الترويجية"
                  : "Show Promo Posters"
              }
            />
            <ToggleSwitch
              checked={settings.showCategoriesCarousel}
              onChange={(v) => updateToggle("showCategoriesCarousel", v)}
              label={
                locale === "ar"
                  ? "إظهار كاروسيل الأقسام"
                  : "Show Categories Carousel"
              }
            />
            <ToggleSwitch
              checked={settings.showTopOffers}
              onChange={(v) => updateToggle("showTopOffers", v)}
              label={
                locale === "ar"
                  ? "إظهار قسم أقوى العروض"
                  : "Show Top Offers Carousel"
              }
            />
            <ToggleSwitch
              checked={settings.showGoalStacks}
              onChange={(v) => updateToggle("showGoalStacks", v)}
              label={
                locale === "ar"
                  ? "إظهار باقات الأهداف"
                  : "Show Goal Stacks Section"
              }
            />
            <ToggleSwitch
              checked={settings.showKitchenSpotlight}
              onChange={(v) => updateToggle("showKitchenSpotlight", v)}
              label={
                locale === "ar"
                  ? "إظهار قسم مطبخ لايون"
                  : "Show Lion Fit Kitchen Spotlight"
              }
            />
            <ToggleSwitch
              checked={settings.showEquipmentSpotlight}
              onChange={(v) => updateToggle("showEquipmentSpotlight", v)}
              label={
                locale === "ar"
                  ? "إظهار قسم المعدات الرياضية"
                  : "Show Lion Pro Gear Equipment Spotlight"
              }
            />
            <ToggleSwitch
              checked={settings.showNewArrivals}
              onChange={(v) => updateToggle("showNewArrivals", v)}
              label={
                locale === "ar"
                  ? "إظهار وصل حديثاً والباقات"
                  : "Show New Arrivals & Bundles"
              }
            />
            <ToggleSwitch
              checked={settings.showBrandsSection}
              onChange={(v) => updateToggle("showBrandsSection", v)}
              label={
                locale === "ar" ? "إظهار قسم البراندات" : "Show Brands Section"
              }
            />
            <ToggleSwitch
              checked={settings.showBranchSection}
              onChange={(v) => updateToggle("showBranchSection", v)}
              label={
                locale === "ar"
                  ? "إظهار قسم الفروع والتوصيل"
                  : "Show Branch & Delivery Section"
              }
            />
          </div>
        </div>
      )}

      <div className="space-y-3">
        <h2 className="text-base font-black text-white">
          {locale === "ar" ? "عناصر السلايدر" : "Slider Items"}
        </h2>
        {sliders.map((s) => (
          <div
            key={s.id}
            className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-[#1F2B1F] bg-[#111611] p-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#0B3D1C] px-2.5 py-0.5 text-[10px] font-black text-[#D9FF00]">
                  {s.position}
                </span>
                <span
                  className={`text-[11px] font-bold ${
                    s.isVisible ? "text-[#24D800]" : "text-red-400"
                  }`}
                >
                  {s.isVisible ? t.visible : t.hidden}
                </span>
              </div>
              <p className="mt-1.5 text-sm font-bold text-white">
                {locale === "ar" ? s.textAr : s.textEn}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => toggleItemVis(s)}
                className="rounded-xl border border-[#243424] px-3 py-1.5 text-xs font-bold text-[#D9FF00] hover:bg-[#161E16]"
              >
                {s.isVisible ? (
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5" /> {t.visible}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[#94A394]">
                    <EyeOff className="h-3.5 w-3.5" /> {t.hidden}
                  </span>
                )}
              </button>
              <Link
                href={`/sliders/${s.id}/edit`}
                className="rounded-xl p-2 text-[#94A394] hover:bg-white/10 hover:text-white"
              >
                <Pencil className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => setDeleteTarget(s)}
                className="rounded-xl p-2 text-[#94A394] hover:bg-red-500/10 hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        itemName={
          deleteTarget
            ? locale === "ar"
              ? deleteTarget.textAr
              : deleteTarget.textEn
            : undefined
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
