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

export interface OfferPayload {
  id?: string;
  slug: string;
  titleEn: string;
  titleAr: string;
  subtitleEn?: string | null;
  subtitleAr?: string | null;
  badgeEn?: string | null;
  badgeAr?: string | null;
  type: "BUNDLE" | "FLASH_DEAL" | "GOAL_STACK";
  discountPercent?: number | null;
  bundlePrice?: number | null;
  originalPrice?: number | null;
  image?: string | null;
  productSlugs: string[];
  isVisible: boolean;
  sortOrder: number;
}

export function OfferForm({ initial }: { initial?: OfferPayload | null }) {
  const router = useRouter();
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    slug: initial?.slug || "",
    titleEn: initial?.titleEn || "",
    titleAr: initial?.titleAr || "",
    subtitleEn: initial?.subtitleEn || "",
    subtitleAr: initial?.subtitleAr || "",
    badgeEn: initial?.badgeEn || "SAVE 20%",
    badgeAr: initial?.badgeAr || "وفر 20%",
    type: initial?.type || ("BUNDLE" as OfferPayload["type"]),
    discountPercent: initial?.discountPercent ?? 20,
    bundlePrice: initial?.bundlePrice ?? 0,
    originalPrice: initial?.originalPrice ?? 0,
    image: initial?.image || "/images/mfs/prod-bundle-evolve.webp",
    productSlugs: (initial?.productSlugs || []).join(", "),
    isVisible: initial?.isVisible ?? true,
    sortOrder: initial?.sortOrder ?? 1,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      slug:
        form.slug.trim() ||
        form.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      discountPercent: Number(form.discountPercent),
      bundlePrice: Number(form.bundlePrice),
      originalPrice: Number(form.originalPrice),
      sortOrder: Number(form.sortOrder),
      productSlugs: form.productSlugs
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    try {
      if (initial?.id) {
        await apiFetch(`/offers/${initial.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        notify(locale === "ar" ? "تم تحديث العرض" : "Offer updated");
      } else {
        await apiFetch("/offers", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        notify(locale === "ar" ? "تم إضافة العرض" : "Offer created");
      }
      router.push("/offers");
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
        title={initial ? t.editOffer : t.addOffer}
        subtitle={t.offersSub}
        action={
          <Link
            href="/offers"
            className="inline-flex items-center gap-2 rounded-full border border-[#243424] bg-[#111611] px-4 py-2 text-xs font-bold text-[#E5EAE5] hover:border-[#D9FF00]"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            <span>{t.back}</span>
          </Link>
        }
      />

      <div className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={locale === "ar" ? "العنوان بالإنجليزية *" : "Title (EN) *"}>
            <input
              required
              value={form.titleEn}
              onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "العنوان بالعربية *" : "Title (AR) *"}>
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
          <Field label={locale === "ar" ? "الوصف بالإنجليزية" : "Subtitle (EN)"}>
            <input
              value={form.subtitleEn}
              onChange={(e) => setForm({ ...form, subtitleEn: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "الوصف بالعربية" : "Subtitle (AR)"}>
            <input
              dir="rtl"
              value={form.subtitleAr}
              onChange={(e) => setForm({ ...form, subtitleAr: e.target.value })}
              className={inputCls}
            />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Field label={locale === "ar" ? "النوع" : "Type"}>
            <select
              value={form.type}
              onChange={(e) =>
                setForm({
                  ...form,
                  type: e.target.value as OfferPayload["type"],
                })
              }
              className={inputCls}
            >
              <option value="BUNDLE">Bundle</option>
              <option value="FLASH_DEAL">Flash Deal</option>
              <option value="GOAL_STACK">Goal Stack</option>
            </select>
          </Field>
          <Field label={locale === "ar" ? "نسبة الخصم %" : "Discount %"}>
            <input
              type="number"
              value={form.discountPercent}
              onChange={(e) =>
                setForm({ ...form, discountPercent: Number(e.target.value) })
              }
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "سعر الباقة" : "Bundle Price"}>
            <input
              type="number"
              value={form.bundlePrice}
              onChange={(e) =>
                setForm({ ...form, bundlePrice: Number(e.target.value) })
              }
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "السعر الأصلي" : "Original Price"}>
            <input
              type="number"
              value={form.originalPrice}
              onChange={(e) =>
                setForm({ ...form, originalPrice: Number(e.target.value) })
              }
              className={inputCls}
            />
          </Field>
        </div>

        <ImageUrlInput
          label={locale === "ar" ? "صورة العرض / الباقة" : "Offer Banner Image"}
          value={form.image}
          onChange={(url) => setForm({ ...form, image: url })}
        />

        <Field
          label={
            locale === "ar"
              ? "المنتجات المشمولة (Slugs مفصولة بفاصلة)"
              : "Included Product Slugs (comma separated)"
          }
        >
          <input
            value={form.productSlugs}
            onChange={(e) =>
              setForm({ ...form, productSlugs: e.target.value })
            }
            className={inputCls}
          />
        </Field>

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
          href="/offers"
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
