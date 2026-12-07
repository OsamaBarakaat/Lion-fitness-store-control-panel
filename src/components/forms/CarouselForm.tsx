"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import {
  Field,
  ImageUrlInput,
  SectionHeader,
  inputCls,
} from "@/components/ui/Controls";

export interface HeroSlidePayload {
  id?: string;
  image: string;
  altEn: string;
  altAr: string;
  href: string;
  badgeEn?: string | null;
  badgeAr?: string | null;
  titleEn: string;
  titleAr: string;
  subtitleEn?: string | null;
  subtitleAr?: string | null;
  ctaEn: string;
  ctaAr: string;
  sortOrder: number;
  isVisible: boolean;
}

export function CarouselForm({
  initial,
}: {
  initial?: HeroSlidePayload | null;
}) {
  const router = useRouter();
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    image: initial?.image || "/images/hero-supplements.jpg",
    altEn: initial?.altEn || "Lion Fitness Store Banner",
    altAr: initial?.altAr || "بانر متجر لايون فيتنس",
    href: initial?.href || "/shop",
    badgeEn: initial?.badgeEn || "EAT. TRAIN. ROAR.",
    badgeAr: initial?.badgeAr || "كل. تمرن. ازأر.",
    titleEn: initial?.titleEn || "",
    titleAr: initial?.titleAr || "",
    subtitleEn: initial?.subtitleEn || "",
    subtitleAr: initial?.subtitleAr || "",
    ctaEn: initial?.ctaEn || "Shop Now",
    ctaAr: initial?.ctaAr || "تسوق الآن",
    sortOrder: initial?.sortOrder ?? 1,
    isVisible: initial?.isVisible ?? true,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, sortOrder: Number(form.sortOrder) };
    try {
      if (initial?.id) {
        await apiFetch(`/hero-slides/${initial.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        notify(locale === "ar" ? "تم تحديث الشريحة" : "Slide updated");
      } else {
        await apiFetch("/hero-slides", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        notify(locale === "ar" ? "تم إضافة الشريحة" : "Slide created");
      }
      router.push("/carousels");
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
      <SectionHeader
        title={initial ? t.editSlide : t.addSlide}
        subtitle={t.carouselsSub}
        action={
          <Link
            href="/carousels"
            className="inline-flex items-center gap-2 rounded-full border border-[#243424] bg-[#111611] px-4 py-2 text-xs font-bold text-[#E5EAE5] hover:border-[#D9FF00]"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            <span>{t.back}</span>
          </Link>
        }
      />
      <div className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-6 space-y-4">
        <ImageUrlInput
          label={locale === "ar" ? "صورة الشريحة *" : "Slide Image *"}
          value={form.image}
          onChange={(url) => setForm({ ...form, image: url })}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={locale === "ar" ? "العنوان (EN) *" : "Title (EN) *"}>
            <input
              required
              value={form.titleEn}
              onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "العنوان (AR) *" : "Title (AR) *"}>
            <input
              required
              dir="rtl"
              value={form.titleAr}
              onChange={(e) => setForm({ ...form, titleAr: e.target.value })}
              className={inputCls}
            />
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={locale === "ar" ? "الوصف (EN)" : "Subtitle (EN)"}>
            <input
              value={form.subtitleEn}
              onChange={(e) => setForm({ ...form, subtitleEn: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "الوصف (AR)" : "Subtitle (AR)"}>
            <input
              dir="rtl"
              value={form.subtitleAr}
              onChange={(e) => setForm({ ...form, subtitleAr: e.target.value })}
              className={inputCls}
            />
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={locale === "ar" ? "الشارة (EN)" : "Badge (EN)"}>
            <input
              value={form.badgeEn}
              onChange={(e) => setForm({ ...form, badgeEn: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "الشارة (AR)" : "Badge (AR)"}>
            <input
              dir="rtl"
              value={form.badgeAr}
              onChange={(e) => setForm({ ...form, badgeAr: e.target.value })}
              className={inputCls}
            />
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label={locale === "ar" ? "نص الزر (EN)" : "CTA Button (EN)"}>
            <input
              value={form.ctaEn}
              onChange={(e) => setForm({ ...form, ctaEn: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "نص الزر (AR)" : "CTA Button (AR)"}>
            <input
              dir="rtl"
              value={form.ctaAr}
              onChange={(e) => setForm({ ...form, ctaAr: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "الرابط" : "Target Link"}>
            <input
              value={form.href}
              onChange={(e) => setForm({ ...form, href: e.target.value })}
              className={inputCls}
            />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-xs font-bold text-[#D9FF00] cursor-pointer">
          <input
            type="checkbox"
            checked={form.isVisible}
            onChange={(e) => setForm({ ...form, isVisible: e.target.checked })}
          />
          <span>{t.visibleToUsers}</span>
        </label>
      </div>
      <div className="flex justify-end gap-3">
        <Link
          href="/carousels"
          className="rounded-full border border-[#243424] px-6 py-2.5 text-xs font-bold text-[#94A394]"
        >
          {t.cancel}
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[#D9FF00] px-7 py-2.5 text-xs font-black text-[#070A07]"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? t.saving : t.save}</span>
        </button>
      </div>
    </form>
  );
}
