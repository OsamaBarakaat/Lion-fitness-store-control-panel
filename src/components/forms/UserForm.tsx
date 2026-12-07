"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import { Field, SectionHeader, inputCls } from "@/components/ui/Controls";

interface RoleOption {
  id: string;
  nameEn: string;
  nameAr: string;
}

export interface UserPayload {
  id?: string;
  email: string;
  fullName?: string | null;
  phone?: string | null;
  provider?: "EMAIL" | "GOOGLE" | "FACEBOOK";
  role: "CUSTOMER" | "ADMIN" | "SUPER_ADMIN";
  customRoleId?: string | null;
  customRole?: { id: string; nameEn: string; nameAr: string } | null;
  isActive: boolean;
}

export function UserForm({ initial }: { initial?: UserPayload | null }) {
  const router = useRouter();
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const [saving, setSaving] = useState(false);
  const [roles, setRoles] = useState<RoleOption[]>([]);

  const [form, setForm] = useState({
    email: initial?.email || "",
    fullName: initial?.fullName || "",
    phone: initial?.phone || "",
    password: "",
    role: initial?.role || ("ADMIN" as UserPayload["role"]),
    customRoleId: initial?.customRoleId || "",
    isActive: initial?.isActive ?? true,
  });

  useEffect(() => {
    apiFetch<RoleOption[]>("/roles")
      .then(setRoles)
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload: Record<string, unknown> = {
      email: form.email,
      fullName: form.fullName,
      phone: form.phone || undefined,
      role: form.role,
      customRoleId: form.customRoleId || null,
      isActive: form.isActive,
    };
    if (form.password.trim()) {
      payload.password = form.password;
    }

    try {
      if (initial?.id) {
        await apiFetch(`/users/${initial.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        notify(locale === "ar" ? "تم تحديث المستخدم" : "User updated");
      } else {
        await apiFetch("/users", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        notify(locale === "ar" ? "تم إضافة المستخدم" : "User created");
      }
      router.push("/users");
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
        title={
          initial
            ? locale === "ar"
              ? "تعديل بيانات المستخدم"
              : "Edit User"
            : locale === "ar"
              ? "إضافة مستخدم / أدمن جديد"
              : "Add New User / Admin"
        }
        action={
          <Link
            href="/users"
            className="inline-flex items-center gap-2 rounded-full border border-[#243424] bg-[#111611] px-4 py-2 text-xs font-bold text-[#E5EAE5] hover:border-[#D9FF00]"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            <span>{t.back}</span>
          </Link>
        }
      />

      <div className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={locale === "ar" ? "الاسم الكامل *" : "Full Name *"}>
            <input
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "البريد الإلكتروني *" : "Email *"}>
            <input
              type="email"
              dir="ltr"
              required
              disabled={Boolean(initial?.id)}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputCls}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={locale === "ar" ? "رقم الهاتف" : "Phone"}>
            <input
              dir="ltr"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field
            label={
              initial
                ? locale === "ar"
                  ? "كلمة مرور جديدة (اختياري)"
                  : "New Password (optional)"
                : locale === "ar"
                  ? "كلمة المرور *"
                  : "Password *"
            }
          >
            <input
              type="password"
              dir="ltr"
              required={!initial}
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              className={inputCls}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={locale === "ar" ? "نوع الحساب" : "System Role"}>
            <select
              value={form.role}
              onChange={(e) =>
                setForm({
                  ...form,
                  role: e.target.value as UserPayload["role"],
                })
              }
              className={inputCls}
            >
              <option value="CUSTOMER">CUSTOMER</option>
              <option value="ADMIN">ADMIN</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
            </select>
          </Field>
          <Field label={locale === "ar" ? "الدور المخصص (الصلاحيات)" : "Custom Role & Permissions"}>
            <select
              value={form.customRoleId}
              onChange={(e) =>
                setForm({ ...form, customRoleId: e.target.value })
              }
              className={inputCls}
            >
              <option value="">
                {locale === "ar" ? "— بدون دور مخصص —" : "— None —"}
              </option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {locale === "ar" ? r.nameAr : r.nameEn}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <label className="flex items-center gap-2 text-xs font-bold text-[#D9FF00] cursor-pointer">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
          />
          <span>{t.active}</span>
        </label>
      </div>

      <div className="flex justify-end gap-3">
        <Link
          href="/users"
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
