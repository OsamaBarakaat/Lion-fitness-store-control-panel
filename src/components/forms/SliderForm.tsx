"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import { Field, SectionHeader, inputCls } from "@/components/ui/Controls";

export interface SliderPayload {
  id?: string;
  textEn: string;
  textAr: string;
  highlightEn?: string | null;
  highlightAr?: string | null;
  linkUrl?: string | null;
  position: "TOP_MARQUEE" | "PROMO_BANNER" | "MIDDLE_SLIDER";
  sortOrder: number;
  isVisible: boolean;
}

export function SliderForm({ initial }: { initial?: SliderPayload | null }) {
  const router = useRouter();
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    textEn: initial?.textEn || "",
    textAr: initial?.textAr || "",
    highlightEn: initial?.highlightEn || "",
    highlightAr: initial?.highlightAr || "",
    linkUrl: initial?.linkUrl || "",
    position: initial?.position || ("TOP_MARQUEE" as SliderPayload["position"]),
    sortOrder: initial?.sortOrder ?? 1,
    isVisible: initial?.isVisible ?? true,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, sortOrder: Number(form.sortOrder) };
    try {
      if (initial?.id) {
        await apiFetch(`/sliders/${initial.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        notify(locale === "ar" ? "تم تحديث السلايدر" : "Slider item updated");
      } else {
        await apiFetch("/sliders", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        notify(locale === "ar" ? "تم إضافة السلايدر" : "Slider item added");
      }
      router.push("/sliders");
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
        title={initial ? t.editSlider : t.addSlider}
        subtitle={t.slidersSub}
        action={
          <Link
            href="/sliders"
            className="inline-flex items-center gap-2 rounded-full border border-[#243424] bg-[#111611] px-4 py-2 text-xs font-bold text-[#E5EAE5] hover:border-[#D9FF00]"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            <span>{t.back}</span>
          </Link>
        }
      />
      <div className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-6 space-y-4">
        <Field label={locale === "ar" ? "نص السلايدر (EN) *" : "Slider Text (EN) *"}>
          <input
            required
            value={form.textEn}
            onChange={(e) => setForm({ ...form, textEn: e.target.value })}
            className={inputCls}
          />
        </Field>
        <Field label={locale === "ar" ? "نص السلايدر (AR) *" : "Slider Text (AR) *"}>
          <input
            required
            dir="rtl"
            value={form.textAr}
            onChange={(e) => setForm({ ...form, textAr: e.target.value })}
            className={inputCls}
          />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={locale === "ar" ? "الموقع" : "Position"}>
            <select
              value={form.position}
              onChange={(e) =>
                setForm({
                  ...form,
                  position: e.target.value as SliderPayload["position"],
                })
              }
              className={inputCls}
            >
              <option value="TOP_MARQUEE">Top Marquee Slider</option>
              <option value="PROMO_BANNER">Promo Banner</option>
              <option value="MIDDLE_SLIDER">Middle Slider</option>
            </select>
          </Field>
          <Field label={locale === "ar" ? "رابط (اختياري)" : "Link URL (optional)"}>
            <input
              value={form.linkUrl}
              onChange={(e) => setForm({ ...form, linkUrl: e.target.value })}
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
          href="/sliders"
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
