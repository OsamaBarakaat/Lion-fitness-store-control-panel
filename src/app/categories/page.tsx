"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, FolderPlus, FolderTree } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import {
  CenterLoader,
  CleanImage,
  ConfirmDialog,
  EmptyState,
  Field,
  Modal,
  SectionHeader,
  inputCls,
} from "@/components/ui/Controls";

interface SubCategory {
  id: string;
  slug: string;
  labelEn: string;
  labelAr: string;
}
interface Category {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  vertical: string;
  image: string;
  isVisible: boolean;
  subcategories: SubCategory[];
}

export default function CategoriesPage() {
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [subModalCatId, setSubModalCatId] = useState<string | null>(null);
  const [subForm, setSubForm] = useState({ slug: "", labelEn: "", labelAr: "" });

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiFetch<Category[]>("/categories?includeHidden=true");
      setCategories(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load().catch((e) => notify(e.message, "error"));
  }, []);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await apiFetch(`/categories/${deleteTarget.id}`, { method: "DELETE" });
    notify(locale === "ar" ? "تم حذف القسم" : "Category deleted");
    setDeleteTarget(null);
    load();
  };

  const addSubcategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subModalCatId) return;
    await apiFetch(`/categories/${subModalCatId}/subcategories`, {
      method: "POST",
      body: JSON.stringify({
        ...subForm,
        slug:
          subForm.slug.trim() ||
          subForm.labelEn.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      }),
    });
    notify(locale === "ar" ? "تمت إضافة القسم الفرعي" : "Subcategory added");
    setSubModalCatId(null);
    setSubForm({ slug: "", labelEn: "", labelAr: "" });
    load();
  };

  const deleteSubcategory = async (subId: string) => {
    await apiFetch(`/categories/subcategories/${subId}`, { method: "DELETE" });
    notify(locale === "ar" ? "تم حذف القسم الفرعي" : "Subcategory removed");
    load();
  };

  return (
    <div>
      <SectionHeader
        title={t.categoriesTitle}
        subtitle={t.categoriesSub}
        action={
          <Link
            href="/categories/new"
            className="inline-flex items-center gap-2 rounded-full bg-[#D9FF00] px-5 py-2.5 text-xs font-black text-[#070A07]"
          >
            <Plus className="h-4 w-4" />
            <span>{t.addCategory}</span>
          </Link>
        }
      />

      {loading ? (
        <CenterLoader />
      ) : categories.length === 0 ? (
        <EmptyState icon={FolderTree} title={t.noItems} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {categories.map((c) => (
          <div
            key={c.id}
            className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-5 space-y-4 hover:border-[#2C3E2C] transition"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <CleanImage
                  src={c.image}
                  alt={c.nameEn}
                  className="h-14 w-14 rounded-2xl object-cover border border-[#243424] bg-[#070A07]"
                />
                <div>
                  <h3 className="text-sm font-black text-white">
                    {locale === "ar" ? c.nameAr : c.nameEn}
                  </h3>
                  <p className="text-[11px] text-[#94A394]">
                    {c.slug} •{" "}
                    <span
                      className={
                        c.isVisible ? "text-[#24D800]" : "text-red-400"
                      }
                    >
                      {c.isVisible ? t.visible : t.hidden}
                    </span>
                  </p>
                </div>
              </div>
              <div className="flex gap-1">
                <Link
                  href={`/categories/${c.id}/edit`}
                  className="rounded-xl p-2 text-[#94A394] hover:bg-white/10 hover:text-white"
                >
                  <Pencil className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(c)}
                  className="rounded-xl p-2 text-[#94A394] hover:bg-red-500/10 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="border-t border-[#1F2B1F] pt-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase text-[#94A394]">
                  {locale === "ar" ? "الأقسام الفرعية" : "Subcategories"} (
                  {c.subcategories?.length || 0})
                </span>
                <button
                  type="button"
                  onClick={() => setSubModalCatId(c.id)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#D9FF00] hover:underline"
                >
                  <FolderPlus className="h-3.5 w-3.5" />
                  <span>
                    {locale === "ar" ? "إضافة فرعي" : "Add Subcategory"}
                  </span>
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {c.subcategories?.map((s) => (
                  <span
                    key={s.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#243424] bg-[#0B0F0B] px-3 py-1 text-[11px] font-semibold text-[#E5EAE5]"
                  >
                    <span>{locale === "ar" ? s.labelAr : s.labelEn}</span>
                    <button
                      type="button"
                      onClick={() => deleteSubcategory(s.id)}
                      className="text-[#667766] hover:text-red-400"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
        </div>
      )}

      <Modal
        open={Boolean(subModalCatId)}
        onClose={() => setSubModalCatId(null)}
        title={locale === "ar" ? "إضافة قسم فرعي" : "Add Subcategory"}
      >
        <form onSubmit={addSubcategory} className="space-y-4">
          <Field label={locale === "ar" ? "الاسم بالإنجليزية *" : "Label (EN) *"}>
            <input
              required
              value={subForm.labelEn}
              onChange={(e) =>
                setSubForm({ ...subForm, labelEn: e.target.value })
              }
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "الاسم بالعربية *" : "Label (AR) *"}>
            <input
              required
              dir="rtl"
              value={subForm.labelAr}
              onChange={(e) =>
                setSubForm({ ...subForm, labelAr: e.target.value })
              }
              className={inputCls}
            />
          </Field>
          <Field label="Slug">
            <input
              value={subForm.slug}
              onChange={(e) => setSubForm({ ...subForm, slug: e.target.value })}
              className={inputCls}
            />
          </Field>
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="rounded-full bg-[#D9FF00] px-6 py-2 text-xs font-black text-[#070A07]"
            >
              {t.save}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        itemName={
          deleteTarget
            ? locale === "ar"
              ? deleteTarget.nameAr
              : deleteTarget.nameEn
            : undefined
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
