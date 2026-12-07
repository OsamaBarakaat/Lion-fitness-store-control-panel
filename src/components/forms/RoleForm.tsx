"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, ShieldCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import { Field, SectionHeader, inputCls } from "@/components/ui/Controls";

export const ALL_PERMISSIONS = [
  { key: "products.read", en: "View Products", ar: "عرض المنتجات" },
  { key: "products.write", en: "Add / Edit / Delete Products", ar: "إدارة المنتجات" },
  { key: "categories.write", en: "Manage Categories", ar: "إدارة الأقسام" },
  { key: "offers.write", en: "Manage Bundles & Offers", ar: "إدارة الباقات والعروض" },
  { key: "brands.write", en: "Manage Brands", ar: "إدارة البراندات" },
  { key: "branches.write", en: "Manage Branches", ar: "إدارة الفروع" },
  { key: "carousels.write", en: "Manage Carousels", ar: "إدارة الكاروسيل" },
  { key: "sliders.write", en: "Manage Sliders & Visibility", ar: "إدارة السلايدر والظهور" },
  { key: "orders.read", en: "View Orders", ar: "عرض الطلبات" },
  { key: "orders.write", en: "Update Order Status", ar: "تحديث حالة الطلبات" },
  { key: "settings.write", en: "Manage Contacts & Social", ar: "إدارة التواصل والسوشيال" },
  { key: "users.manage", en: "Add & Manage Users", ar: "إدارة المستخدمين" },
  { key: "roles.manage", en: "Manage Roles & Permissions", ar: "إدارة الأدوار والصلاحيات" },
  {
    key: "password_resets.manage",
    en: "Handle Reset Password Requests",
    ar: "إدارة طلبات استعادة كلمة المرور",
  },
];

export interface RolePayload {
  id?: string;
  nameEn: string;
  nameAr: string;
  slug: string;
  descriptionEn?: string | null;
  descriptionAr?: string | null;
  permissions: string[];
  isSystem?: boolean;
  _count?: { users: number };
}

export function RoleForm({ initial }: { initial?: RolePayload | null }) {
  const router = useRouter();
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    nameEn: initial?.nameEn || "",
    nameAr: initial?.nameAr || "",
    slug: initial?.slug || "",
    descriptionEn: initial?.descriptionEn || "",
    descriptionAr: initial?.descriptionAr || "",
    permissions: initial?.permissions || ([] as string[]),
  });

  const togglePerm = (key: string) => {
    setForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(key)
        ? prev.permissions.filter((p) => p !== key)
        : [...prev.permissions, key],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (initial?.id) {
        await apiFetch(`/roles/${initial.id}`, {
          method: "PATCH",
          body: JSON.stringify(form),
        });
        notify(locale === "ar" ? "تم تحديث الدور" : "Role updated");
      } else {
        await apiFetch("/roles", {
          method: "POST",
          body: JSON.stringify(form),
        });
        notify(locale === "ar" ? "تم إنشاء الدور" : "Role created");
      }
      router.push("/roles");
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
        title={
          initial
            ? locale === "ar"
              ? "تعديل الدور والصلاحيات"
              : "Edit Role & Permissions"
            : locale === "ar"
              ? "إضافة دور جديد"
              : "Create New Role"
        }
        action={
          <Link
            href="/roles"
            className="inline-flex items-center gap-2 rounded-full border border-[#243424] bg-[#111611] px-4 py-2 text-xs font-bold text-[#E5EAE5] hover:border-[#D9FF00]"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            <span>{t.back}</span>
          </Link>
        }
      />

      <div className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-6 space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={locale === "ar" ? "اسم الدور (EN) *" : "Role Name (EN) *"}>
            <input
              required
              value={form.nameEn}
              onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "اسم الدور (AR) *" : "Role Name (AR) *"}>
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
          <Field label={locale === "ar" ? "الوصف (EN)" : "Description (EN)"}>
            <input
              value={form.descriptionEn}
              onChange={(e) =>
                setForm({ ...form, descriptionEn: e.target.value })
              }
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "الوصف (AR)" : "Description (AR)"}>
            <input
              dir="rtl"
              value={form.descriptionAr}
              onChange={(e) =>
                setForm({ ...form, descriptionAr: e.target.value })
              }
              className={inputCls}
            />
          </Field>
        </div>

        <div className="border-t border-[#1F2B1F] pt-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="flex items-center gap-2 text-xs font-black text-[#D9FF00]">
              <ShieldCheck className="h-4 w-4" />
              <span>
                {locale === "ar" ? "الصلاحيات الممنوحة" : "Assigned Permissions"}
              </span>
            </p>
            <button
              type="button"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  permissions:
                    prev.permissions.length === ALL_PERMISSIONS.length
                      ? []
                      : ALL_PERMISSIONS.map((p) => p.key),
                }))
              }
              className="text-xs font-bold text-[#D9FF00] hover:underline"
            >
              {form.permissions.length === ALL_PERMISSIONS.length
                ? locale === "ar"
                  ? "إلغاء تحديد الكل"
                  : "Deselect All"
                : locale === "ar"
                  ? "تحديد الكل"
                  : "Select All"}
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {ALL_PERMISSIONS.map((perm) => {
              const checked = form.permissions.includes(perm.key);
              return (
                <label
                  key={perm.key}
                  className={`flex items-center gap-2.5 rounded-2xl border p-3 text-xs font-bold cursor-pointer transition ${
                    checked
                      ? "border-[#D9FF00]/60 bg-[#0B3D1C]/40 text-white"
                      : "border-[#1F2B1F] bg-[#0B0F0B] text-[#94A394]"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => togglePerm(perm.key)}
                  />
                  <span>{locale === "ar" ? perm.ar : perm.en}</span>
                </label>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Link
          href="/roles"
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
