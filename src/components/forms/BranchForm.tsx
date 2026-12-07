"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import { Field, SectionHeader, inputCls } from "@/components/ui/Controls";

export interface BranchPayload {
  id?: string;
  slug: string;
  cityEn: string;
  cityAr: string;
  nameEn: string;
  nameAr: string;
  addressEn: string;
  addressAr: string;
  phone: string;
  hoursEn: string;
  hoursAr: string;
  mapsUrl: string;
  supportsPickup: boolean;
  supportsInstallments: boolean;
  isActive: boolean;
}

export function BranchForm({ initial }: { initial?: BranchPayload | null }) {
  const router = useRouter();
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    slug: initial?.slug || "",
    cityEn: initial?.cityEn || "",
    cityAr: initial?.cityAr || "",
    nameEn: initial?.nameEn || "",
    nameAr: initial?.nameAr || "",
    addressEn: initial?.addressEn || "",
    addressAr: initial?.addressAr || "",
    phone: initial?.phone || "010 80 535726",
    hoursEn: initial?.hoursEn || "Daily 10:00 AM – 12:00 AM",
    hoursAr: initial?.hoursAr || "يومياً 10:00 ص – 12:00 م",
    mapsUrl: initial?.mapsUrl || "",
    supportsPickup: initial?.supportsPickup ?? true,
    supportsInstallments: initial?.supportsInstallments ?? true,
    isActive: initial?.isActive ?? true,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      slug:
        form.slug.trim() ||
        form.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    };
    try {
      if (initial?.id) {
        await apiFetch(`/branches/${initial.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        notify(locale === "ar" ? "تم تحديث الفرع" : "Branch updated");
      } else {
        await apiFetch("/branches", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        notify(locale === "ar" ? "تم إضافة الفرع" : "Branch created");
      }
      router.push("/branches");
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
        title={initial ? t.editBranch : t.addBranch}
        subtitle={t.branchesSub}
        action={
          <Link
            href="/branches"
            className="inline-flex items-center gap-2 rounded-full border border-[#243424] bg-[#111611] px-4 py-2 text-xs font-bold text-[#E5EAE5] hover:border-[#D9FF00]"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            <span>{t.back}</span>
          </Link>
        }
      />
      <div className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={locale === "ar" ? "اسم الفرع (EN) *" : "Branch Name (EN) *"}>
            <input
              required
              value={form.nameEn}
              onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "اسم الفرع (AR) *" : "Branch Name (AR) *"}>
            <input
              required
              dir="rtl"
              value={form.nameAr}
              onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
              className={inputCls}
            />
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={locale === "ar" ? "المدينة (EN) *" : "City (EN) *"}>
            <input
              required
              value={form.cityEn}
              onChange={(e) => setForm({ ...form, cityEn: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "المدينة (AR) *" : "City (AR) *"}>
            <input
              required
              dir="rtl"
              value={form.cityAr}
              onChange={(e) => setForm({ ...form, cityAr: e.target.value })}
              className={inputCls}
            />
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={locale === "ar" ? "العنوان (EN) *" : "Address (EN) *"}>
            <input
              required
              value={form.addressEn}
              onChange={(e) => setForm({ ...form, addressEn: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "العنوان (AR) *" : "Address (AR) *"}>
            <input
              required
              dir="rtl"
              value={form.addressAr}
              onChange={(e) => setForm({ ...form, addressAr: e.target.value })}
              className={inputCls}
            />
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label={locale === "ar" ? "الهاتف *" : "Phone *"}>
            <input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "مواعيد العمل (EN)" : "Hours (EN)"}>
            <input
              value={form.hoursEn}
              onChange={(e) => setForm({ ...form, hoursEn: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "مواعيد العمل (AR)" : "Hours (AR)"}>
            <input
              dir="rtl"
              value={form.hoursAr}
              onChange={(e) => setForm({ ...form, hoursAr: e.target.value })}
              className={inputCls}
            />
          </Field>
        </div>
        <Field label="Google Maps URL">
          <input
            value={form.mapsUrl}
            onChange={(e) => setForm({ ...form, mapsUrl: e.target.value })}
            className={inputCls}
          />
        </Field>
        <div className="flex flex-wrap gap-5 pt-2 text-xs font-bold">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.supportsPickup}
              onChange={(e) =>
                setForm({ ...form, supportsPickup: e.target.checked })
              }
            />
            <span>
              {locale === "ar" ? "يدعم الاستلام من الفرع" : "Supports Pickup"}
            </span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.supportsInstallments}
              onChange={(e) =>
                setForm({ ...form, supportsInstallments: e.target.checked })
              }
            />
            <span>
              {locale === "ar" ? "يدعم التقسيط" : "Supports Installments"}
            </span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) =>
                setForm({ ...form, isActive: e.target.checked })
              }
            />
            <span className="text-[#D9FF00]">{t.active}</span>
          </label>
        </div>
      </div>
      <div className="flex justify-end gap-3">
        <Link
          href="/branches"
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
