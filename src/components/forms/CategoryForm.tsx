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

export interface CategoryPayload {
  id?: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  vertical: string;
  iconName: string;
  image: string;
  railIconImage?: string | null;
  promoTitleEn?: string | null;
  promoTitleAr?: string | null;
  featuredOnHome: boolean;
  isVisible: boolean;
  sortOrder: number;
}

export function CategoryForm({
  initial,
}: {
  initial?: CategoryPayload | null;
}) {
  const router = useRouter();
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    slug: initial?.slug || "",
    nameEn: initial?.nameEn || "",
    nameAr: initial?.nameAr || "",
    vertical: initial?.vertical || "supplements",
    iconName: initial?.iconName || "Dumbbell",
    image: initial?.image || "/images/mfs/cat-protein.webp",
    railIconImage: initial?.railIconImage || "",
    promoTitleEn: initial?.promoTitleEn || "",
    promoTitleAr: initial?.promoTitleAr || "",
    featuredOnHome: initial?.featuredOnHome ?? true,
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
        form.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      railIconImage: form.railIconImage || null,
      sortOrder: Number(form.sortOrder),
    };
    try {
      if (initial?.id) {
        await apiFetch(`/categories/${initial.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        notify(locale === "ar" ? "تم تحديث القسم" : "Category updated");
      } else {
        await apiFetch("/categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        notify(locale === "ar" ? "تم إضافة القسم" : "Category created");
      }
      router.push("/categories");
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
        title={initial ? t.editCategory : t.addCategory}
        subtitle={t.categoriesSub}
        action={
          <Link
            href="/categories"
            className="inline-flex items-center gap-2 rounded-full border border-[#243424] bg-[#111611] px-4 py-2 text-xs font-bold text-[#E5EAE5] hover:border-[#D9FF00]"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            <span>{t.back}</span>
          </Link>
        }
      />

      <div className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={locale === "ar" ? "الاسم بالإنجليزية *" : "Name (EN) *"}>
            <input
              required
              value={form.nameEn}
              onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "الاسم بالعربية *" : "Name (AR) *"}>
            <input
              required
              dir="rtl"
              value={form.nameAr}
              onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
              className={inputCls}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Slug">
            <input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "النوع" : "Vertical"}>
            <select
              value={form.vertical}
              onChange={(e) => setForm({ ...form, vertical: e.target.value })}
              className={inputCls}
            >
              <option value="supplements">{t.supplements}</option>
              <option value="healthy_meals">{t.healthyMeals}</option>
              <option value="equipment">{t.equipment}</option>
              <option value="deals">Deals</option>
              <option value="bundles">{t.bundle}</option>
            </select>
          </Field>
          <Field label={locale === "ar" ? "الترتيب" : "Sort Order"}>
            <input
              type="number"
              value={form.sortOrder}
              onChange={(e) =>
                setForm({ ...form, sortOrder: Number(e.target.value) })
              }
              className={inputCls}
            />
          </Field>
        </div>

        <ImageUrlInput
          label={locale === "ar" ? "صورة القسم" : "Category Image"}
          value={form.image}
          onChange={(url) => setForm({ ...form, image: url })}
        />

        <div className="flex flex-wrap gap-5 pt-2 text-xs font-bold">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.featuredOnHome}
              onChange={(e) =>
                setForm({ ...form, featuredOnHome: e.target.checked })
              }
            />
            <span>
              {locale === "ar" ? "مميز في الرئيسية" : "Featured on Home"}
            </span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isVisible}
              onChange={(e) =>
                setForm({ ...form, isVisible: e.target.checked })
              }
            />
            <span className="text-[#D9FF00]">{t.visibleToUsers}</span>
          </label>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Link
          href="/categories"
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
