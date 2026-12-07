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

export interface BrandPayload {
  id?: string;
  slug: string;
  name: string;
  countryEn: string;
  countryAr: string;
  logoText: string;
  logoImage?: string | null;
  accentColor: string;
  isVisible: boolean;
}

export function BrandForm({ initial }: { initial?: BrandPayload | null }) {
  const router = useRouter();
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    slug: initial?.slug || "",
    name: initial?.name || "",
    countryEn: initial?.countryEn || "United States",
    countryAr: initial?.countryAr || "الولايات المتحدة",
    logoText: initial?.logoText || "",
    logoImage: initial?.logoImage || "",
    accentColor: initial?.accentColor || "#D9FF00",
    isVisible: initial?.isVisible ?? true,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      slug:
        form.slug.trim() ||
        form.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      logoImage: form.logoImage || null,
    };
    try {
      if (initial?.id) {
        await apiFetch(`/brands/${initial.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        notify(locale === "ar" ? "تم تحديث البراند" : "Brand updated");
      } else {
        await apiFetch("/brands", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        notify(locale === "ar" ? "تم إضافة البراند" : "Brand created");
      }
      router.push("/brands");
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
        title={initial ? t.editBrand : t.addBrand}
        subtitle={t.brandsSub}
        action={
          <Link
            href="/brands"
            className="inline-flex items-center gap-2 rounded-full border border-[#243424] bg-[#111611] px-4 py-2 text-xs font-bold text-[#E5EAE5] hover:border-[#D9FF00]"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            <span>{t.back}</span>
          </Link>
        }
      />
      <div className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={locale === "ar" ? "اسم البراند *" : "Brand Name *"}>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "رمز الشعار (مثل ON) *" : "Logo Text *"}>
            <input
              required
              value={form.logoText}
              onChange={(e) => setForm({ ...form, logoText: e.target.value })}
              className={inputCls}
            />
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={locale === "ar" ? "البلد (EN)" : "Country (EN)"}>
            <input
              value={form.countryEn}
              onChange={(e) => setForm({ ...form, countryEn: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "البلد (AR)" : "Country (AR)"}>
            <input
              dir="rtl"
              value={form.countryAr}
              onChange={(e) => setForm({ ...form, countryAr: e.target.value })}
              className={inputCls}
            />
          </Field>
        </div>
        <ImageUrlInput
          label={locale === "ar" ? "شعار البراند (اختياري)" : "Brand Logo Image"}
          value={form.logoImage}
          onChange={(url) => setForm({ ...form, logoImage: url })}
        />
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
          href="/brands"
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
