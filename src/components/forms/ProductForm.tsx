"use client";

import React, { useEffect, useState } from "react";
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

interface Category {
  id: string;
  nameEn: string;
  nameAr: string;
}
interface Brand {
  id: string;
  name: string;
}

export interface ProductPayload {
  id?: string;
  vertical: "supplements" | "healthy_meals" | "equipment";
  slug: string;
  sku: string;
  nameEn: string;
  nameAr: string;
  shortDescriptionEn: string;
  shortDescriptionAr: string;
  descriptionEn: string;
  descriptionAr: string;
  categoryId: string;
  brandId: string;
  originCode: string;
  price: number;
  salePrice?: number | null;
  stock: number;
  images: string[];
  tags: string[];
  isHotDeal: boolean;
  isNewArrival: boolean;
  isBundle: boolean;
  isVisible: boolean;
  defaultMacros?: {
    portionWeight?: string;
    calories?: number;
    proteinGrams?: number;
    carbsGrams?: number;
    fatsGrams?: number;
  } | null;
  defaultEquipmentSpecs?: {
    dimensions?: string;
    weightOrCapacity?: string;
    warranty?: { en: string; ar: string };
  } | null;
}

export function ProductForm({
  initialProduct,
  defaultVertical = "supplements",
}: {
  initialProduct?: ProductPayload | null;
  defaultVertical?: "supplements" | "healthy_meals" | "equipment";
}) {
  const router = useRouter();
  const { locale, notify } = useAdmin();
  const t = dict[locale];

  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    vertical: initialProduct?.vertical || defaultVertical,
    slug: initialProduct?.slug || "",
    sku: initialProduct?.sku || "",
    nameEn: initialProduct?.nameEn || "",
    nameAr: initialProduct?.nameAr || "",
    shortDescriptionEn: initialProduct?.shortDescriptionEn || "",
    shortDescriptionAr: initialProduct?.shortDescriptionAr || "",
    descriptionEn: initialProduct?.descriptionEn || "",
    descriptionAr: initialProduct?.descriptionAr || "",
    categoryId: initialProduct?.categoryId || "",
    brandId: initialProduct?.brandId || "",
    originCode: initialProduct?.originCode || "US",
    price: initialProduct?.price ?? 0,
    salePrice: initialProduct?.salePrice ? String(initialProduct.salePrice) : "",
    stock: initialProduct?.stock ?? 20,
    image: initialProduct?.images?.[0] || "/images/mfs/prod-on-isolate.webp",
    tags: (initialProduct?.tags || []).join(", "),
    isHotDeal: initialProduct?.isHotDeal ?? false,
    isNewArrival: initialProduct?.isNewArrival ?? false,
    isBundle: initialProduct?.isBundle ?? false,
    isVisible: initialProduct?.isVisible ?? true,
    calories: initialProduct?.defaultMacros?.calories ?? 450,
    proteinGrams: initialProduct?.defaultMacros?.proteinGrams ?? 45,
    carbsGrams: initialProduct?.defaultMacros?.carbsGrams ?? 40,
    fatsGrams: initialProduct?.defaultMacros?.fatsGrams ?? 10,
    portionWeight: initialProduct?.defaultMacros?.portionWeight ?? "380g",
    dimensions: initialProduct?.defaultEquipmentSpecs?.dimensions ?? "",
    weightOrCapacity:
      initialProduct?.defaultEquipmentSpecs?.weightOrCapacity ?? "",
    warrantyEn:
      initialProduct?.defaultEquipmentSpecs?.warranty?.en ?? "2 Years Warranty",
  });

  useEffect(() => {
    Promise.all([
      apiFetch<Category[]>("/categories?includeHidden=true"),
      apiFetch<Brand[]>("/brands?includeHidden=true"),
    ])
      .then(([cats, brs]) => {
        setCategories(cats);
        setBrands(brs);
        setForm((prev) => ({
          ...prev,
          categoryId: prev.categoryId || cats[0]?.id || "",
          brandId: prev.brandId || brs[0]?.id || "",
        }));
      })
      .catch((e) => notify(e.message, "error"));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const salePriceNum = form.salePrice ? Number(form.salePrice) : null;
    const discountPercent =
      salePriceNum && form.price > 0
        ? Math.round(((form.price - salePriceNum) / form.price) * 100)
        : null;

    const payload: Record<string, unknown> = {
      vertical: form.vertical,
      slug:
        form.slug.trim() ||
        form.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      sku: form.sku.trim() || `LF-${Date.now().toString().slice(-5)}`,
      nameEn: form.nameEn,
      nameAr: form.nameAr,
      shortDescriptionEn: form.shortDescriptionEn,
      shortDescriptionAr: form.shortDescriptionAr,
      descriptionEn: form.descriptionEn || form.shortDescriptionEn,
      descriptionAr: form.descriptionAr || form.shortDescriptionAr,
      categoryId: form.categoryId,
      brandId: form.brandId,
      originCode: form.originCode,
      price: Number(form.price),
      salePrice: salePriceNum,
      discountPercent,
      stock: Number(form.stock),
      images: form.image ? [form.image] : [],
      tags: form.tags
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      isHotDeal: form.isHotDeal,
      isNewArrival: form.isNewArrival,
      isBundle: form.isBundle,
      isVisible: form.isVisible,
    };

    if (form.vertical === "healthy_meals") {
      payload.defaultMacros = {
        portionWeight: form.portionWeight,
        calories: Number(form.calories),
        proteinGrams: Number(form.proteinGrams),
        carbsGrams: Number(form.carbsGrams),
        fatsGrams: Number(form.fatsGrams),
        fiberGrams: 5,
        sugarGrams: 2,
        allergens: { en: "None", ar: "لا يوجد" },
        heatingInstructions: {
          en: "Microwave for 90 seconds.",
          ar: "يسخن في الميكروويف 90 ثانية.",
        },
        ingredients: { en: form.descriptionEn, ar: form.descriptionAr },
      };
    }

    if (form.vertical === "equipment") {
      payload.defaultEquipmentSpecs = {
        material: { en: "Commercial Steel & Rubber", ar: "فولاذ ومطاط احترافي" },
        dimensions: form.dimensions,
        weightOrCapacity: form.weightOrCapacity,
        warranty: { en: form.warrantyEn, ar: form.warrantyEn },
        includedAccessories: { en: "Standard hardware", ar: "الملحقات الأساسية" },
        usageLevel: { en: "Home & Commercial", ar: "منزلي وتجاري" },
      };
    }

    try {
      if (initialProduct?.id) {
        await apiFetch(`/products/${initialProduct.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        notify(locale === "ar" ? "تم تحديث المنتج بنجاح" : "Product updated");
      } else {
        await apiFetch("/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        notify(locale === "ar" ? "تم إضافة المنتج بنجاح" : "Product created");
      }
      router.push("/products");
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
      <SectionHeader
        title={initialProduct ? t.editProduct : t.newProduct}
        subtitle={t.productsSub}
        action={
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-full border border-[#243424] bg-[#111611] px-4 py-2 text-xs font-bold text-[#E5EAE5] hover:border-[#D9FF00]"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            <span>{t.back}</span>
          </Link>
        }
      />

      <div className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label={locale === "ar" ? "النوع" : "Vertical"}>
            <select
              value={form.vertical}
              onChange={(e) =>
                setForm({
                  ...form,
                  vertical: e.target.value as ProductPayload["vertical"],
                })
              }
              className={inputCls}
            >
              <option value="supplements">{t.supplements}</option>
              <option value="healthy_meals">{t.healthyMeals}</option>
              <option value="equipment">{t.equipment}</option>
            </select>
          </Field>
          <Field label={locale === "ar" ? "القسم" : "Category"}>
            <select
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className={inputCls}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {locale === "ar" ? c.nameAr : c.nameEn}
                </option>
              ))}
            </select>
          </Field>
          <Field label={locale === "ar" ? "البراند" : "Brand"}>
            <select
              value={form.brandId}
              onChange={(e) => setForm({ ...form, brandId: e.target.value })}
              className={inputCls}
            >
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={locale === "ar" ? "الاسم بالإنجليزية *" : "Name (English) *"}>
            <input
              required
              value={form.nameEn}
              onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "الاسم بالعربية *" : "Name (Arabic) *"}>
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
          <Field
            label={
              locale === "ar"
                ? "وصف مختصر بالإنجليزية *"
                : "Short Description (EN) *"
            }
          >
            <input
              required
              value={form.shortDescriptionEn}
              onChange={(e) =>
                setForm({ ...form, shortDescriptionEn: e.target.value })
              }
              className={inputCls}
            />
          </Field>
          <Field
            label={
              locale === "ar"
                ? "وصف مختصر بالعربية *"
                : "Short Description (AR) *"
            }
          >
            <input
              required
              dir="rtl"
              value={form.shortDescriptionAr}
              onChange={(e) =>
                setForm({ ...form, shortDescriptionAr: e.target.value })
              }
              className={inputCls}
            />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Field label="SKU">
            <input
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "السعر (ج.م) *" : "Price (EGP) *"}>
            <input
              type="number"
              required
              value={form.price}
              onChange={(e) =>
                setForm({ ...form, price: Number(e.target.value) })
              }
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "سعر الخصم" : "Sale Price"}>
            <input
              type="number"
              value={form.salePrice}
              onChange={(e) => setForm({ ...form, salePrice: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label={t.stock}>
            <input
              type="number"
              value={form.stock}
              onChange={(e) =>
                setForm({ ...form, stock: Number(e.target.value) })
              }
              className={inputCls}
            />
          </Field>
        </div>

        <ImageUrlInput
          label={
            locale === "ar"
              ? "صورة المنتج (معاينة قبل الرفع)"
              : "Product Image (Preview before upload)"
          }
          value={form.image}
          onChange={(url) => setForm({ ...form, image: url })}
        />

        {form.vertical === "healthy_meals" && (
          <div className="rounded-2xl border border-[#1F2B1F] bg-[#0B0F0B] p-4 space-y-3">
            <p className="text-xs font-black text-[#D9FF00]">
              {locale === "ar"
                ? "القيم الغذائية للوجبة (الماكروز)"
                : "Healthy Meal Macros (Lion Fit Kitchen)"}
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <Field label={locale === "ar" ? "الوزن" : "Portion"}>
                <input
                  value={form.portionWeight}
                  onChange={(e) =>
                    setForm({ ...form, portionWeight: e.target.value })
                  }
                  className={inputCls}
                />
              </Field>
              <Field label={locale === "ar" ? "السعرات" : "Calories"}>
                <input
                  type="number"
                  value={form.calories}
                  onChange={(e) =>
                    setForm({ ...form, calories: Number(e.target.value) })
                  }
                  className={inputCls}
                />
              </Field>
              <Field label={locale === "ar" ? "بروتين (جم)" : "Protein (g)"}>
                <input
                  type="number"
                  value={form.proteinGrams}
                  onChange={(e) =>
                    setForm({ ...form, proteinGrams: Number(e.target.value) })
                  }
                  className={inputCls}
                />
              </Field>
              <Field label={locale === "ar" ? "كارب (جم)" : "Carbs (g)"}>
                <input
                  type="number"
                  value={form.carbsGrams}
                  onChange={(e) =>
                    setForm({ ...form, carbsGrams: Number(e.target.value) })
                  }
                  className={inputCls}
                />
              </Field>
              <Field label={locale === "ar" ? "دهون (جم)" : "Fats (g)"}>
                <input
                  type="number"
                  value={form.fatsGrams}
                  onChange={(e) =>
                    setForm({ ...form, fatsGrams: Number(e.target.value) })
                  }
                  className={inputCls}
                />
              </Field>
            </div>
          </div>
        )}

        {form.vertical === "equipment" && (
          <div className="rounded-2xl border border-[#1F2B1F] bg-[#0B0F0B] p-4 space-y-3">
            <p className="text-xs font-black text-[#D9FF00]">
              {locale === "ar"
                ? "مواصفات المعدات الرياضية"
                : "Equipment Specs (Lion Pro Gear)"}
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Field label={locale === "ar" ? "الأبعاد" : "Dimensions"}>
                <input
                  value={form.dimensions}
                  onChange={(e) =>
                    setForm({ ...form, dimensions: e.target.value })
                  }
                  className={inputCls}
                />
              </Field>
              <Field label={locale === "ar" ? "الوزن / التحمل" : "Capacity"}>
                <input
                  value={form.weightOrCapacity}
                  onChange={(e) =>
                    setForm({ ...form, weightOrCapacity: e.target.value })
                  }
                  className={inputCls}
                />
              </Field>
              <Field label={locale === "ar" ? "الضمان" : "Warranty"}>
                <input
                  value={form.warrantyEn}
                  onChange={(e) =>
                    setForm({ ...form, warrantyEn: e.target.value })
                  }
                  className={inputCls}
                />
              </Field>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-5 pt-2 text-xs font-bold">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isHotDeal}
              onChange={(e) =>
                setForm({ ...form, isHotDeal: e.target.checked })
              }
            />
            <span>{t.hotDeal}</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isNewArrival}
              onChange={(e) =>
                setForm({ ...form, isNewArrival: e.target.checked })
              }
            />
            <span>{t.newArrival}</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isBundle}
              onChange={(e) => setForm({ ...form, isBundle: e.target.checked })}
            />
            <span>{t.bundle}</span>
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

      <div className="flex items-center justify-end gap-3">
        <Link
          href="/products"
          className="rounded-full border border-[#243424] px-6 py-2.5 text-xs font-bold text-[#94A394] hover:text-white"
        >
          {t.cancel}
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[#D9FF00] px-7 py-2.5 text-xs font-black text-[#070A07] hover:bg-[#e7ff5e] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? t.saving : t.save}</span>
        </button>
      </div>
    </form>
  );
}
