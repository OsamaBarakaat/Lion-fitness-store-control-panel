"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import { Field, SectionHeader, inputCls } from "@/components/ui/Controls";

export interface CouponPayload {
  id?: string;
  code: string;
  titleEn?: string | null;
  titleAr?: string | null;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  minOrderAmount?: number | null;
  maxDiscountAmount?: number | null;
  maxUses?: number | null;
  usedCount?: number;
  startsAt?: string | null;
  expiresAt: string;
  isActive: boolean;
}

function toDatetimeLocal(iso?: string | null, fallbackDays = 14): string {
  const d = iso ? new Date(iso) : new Date(Date.now() + fallbackDays * 86400000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function CouponForm({ initial }: { initial?: CouponPayload | null }) {
  const router = useRouter();
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    code: initial?.code || "",
    titleEn: initial?.titleEn || "",
    titleAr: initial?.titleAr || "",
    discountType: initial?.discountType || ("PERCENTAGE" as "PERCENTAGE" | "FIXED"),
    discountValue: initial?.discountValue ?? 15,
    minOrderAmount: initial?.minOrderAmount ? String(initial.minOrderAmount) : "",
    maxDiscountAmount: initial?.maxDiscountAmount
      ? String(initial.maxDiscountAmount)
      : "",
    maxUses: initial?.maxUses ? String(initial.maxUses) : "",
    startsAt: initial?.startsAt ? toDatetimeLocal(initial.startsAt) : "",
    expiresAt: toDatetimeLocal(initial?.expiresAt, 30),
    isActive: initial?.isActive ?? true,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      code: form.code.trim().toUpperCase(),
      titleEn: form.titleEn || undefined,
      titleAr: form.titleAr || undefined,
      discountType: form.discountType,
      discountValue: Number(form.discountValue),
      minOrderAmount: form.minOrderAmount ? Number(form.minOrderAmount) : null,
      maxDiscountAmount: form.maxDiscountAmount
        ? Number(form.maxDiscountAmount)
        : null,
      maxUses: form.maxUses ? Number(form.maxUses) : null,
      startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : null,
      expiresAt: new Date(form.expiresAt).toISOString(),
      isActive: form.isActive,
    };

    try {
      if (initial?.id) {
        await apiFetch(`/coupons/${initial.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        notify(locale === "ar" ? "تم تحديث الكوبون" : "Coupon updated");
      } else {
        await apiFetch("/coupons", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        notify(locale === "ar" ? "تم إنشاء الكوبون" : "Coupon created");
      }
      router.push("/coupons");
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-6">
      <SectionHeader
        title={
          initial
            ? locale === "ar"
              ? "تعديل كوبون الخصم"
              : "Edit Discount Coupon"
            : locale === "ar"
              ? "إضافة كوبون خصم جديد"
              : "Create Discount Coupon"
        }
        subtitle={
          locale === "ar"
            ? "تحديد كود الخصم، نسبة أو مبلغ الخصم، ومدة الصلاحية حتى الانتهاء"
            : "Configure promo code, discount value, usage limits, and expiration date."
        }
        action={
          <Link
            href="/coupons"
            className="inline-flex items-center gap-2 rounded-full border border-[#243424] bg-[#111611] px-4 py-2 text-xs font-bold text-[#E5EAE5] hover:border-[#D9FF00]"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            <span>{t.back}</span>
          </Link>
        }
      />

      <div className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-6 space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label={locale === "ar" ? "كود الكوبون *" : "Coupon Code *"}>
            <input
              required
              dir="ltr"
              value={form.code}
              onChange={(e) =>
                setForm({ ...form, code: e.target.value.toUpperCase() })
              }
              placeholder="LION20"
              className={`${inputCls} font-black uppercase tracking-wider text-[#D9FF00]`}
            />
          </Field>
          <Field label={locale === "ar" ? "نوع الخصم" : "Discount Type"}>
            <select
              value={form.discountType}
              onChange={(e) =>
                setForm({
                  ...form,
                  discountType: e.target.value as "PERCENTAGE" | "FIXED",
                })
              }
              className={inputCls}
            >
              <option value="PERCENTAGE">
                {locale === "ar" ? "نسبة مئوية (%)" : "Percentage (%)"}
              </option>
              <option value="FIXED">
                {locale === "ar" ? "مبلغ ثابت (ج.م)" : "Fixed Amount (EGP)"}
              </option>
            </select>
          </Field>
          <Field label={locale === "ar" ? "قيمة الخصم *" : "Discount Value *"}>
            <input
              type="number"
              dir="ltr"
              required
              min={1}
              value={form.discountValue}
              onChange={(e) =>
                setForm({ ...form, discountValue: Number(e.target.value) })
              }
              className={inputCls}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={locale === "ar" ? "الوصف (EN)" : "Title / Note (EN)"}>
            <input
              dir="ltr"
              value={form.titleEn}
              onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
              placeholder="15% Off Entire Order"
              className={inputCls}
            />
          </Field>
          <Field label={locale === "ar" ? "الوصف (AR)" : "Title / Note (AR)"}>
            <input
              dir="rtl"
              value={form.titleAr}
              onChange={(e) => setForm({ ...form, titleAr: e.target.value })}
              placeholder="خصم 15% على الطلب"
              className={inputCls}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field
            label={
              locale === "ar"
                ? "الحد الأدنى للطلب (ج.م)"
                : "Min Order Amount (EGP)"
            }
          >
            <input
              type="number"
              dir="ltr"
              value={form.minOrderAmount}
              onChange={(e) =>
                setForm({ ...form, minOrderAmount: e.target.value })
              }
              placeholder="500"
              className={inputCls}
            />
          </Field>
          <Field
            label={
              locale === "ar"
                ? "أقصى خصم للكوبون (ج.م)"
                : "Max Discount Cap (EGP)"
            }
          >
            <input
              type="number"
              dir="ltr"
              value={form.maxDiscountAmount}
              onChange={(e) =>
                setForm({ ...form, maxDiscountAmount: e.target.value })
              }
              placeholder="1000"
              className={inputCls}
            />
          </Field>
          <Field
            label={
              locale === "ar"
                ? "الحد الأقصى لعدد الاستخدامات"
                : "Max Uses (optional)"
            }
          >
            <input
              type="number"
              dir="ltr"
              value={form.maxUses}
              onChange={(e) => setForm({ ...form, maxUses: e.target.value })}
              placeholder="100"
              className={inputCls}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label={
              locale === "ar"
                ? "تاريخ البداية (اختياري)"
                : "Start Date (optional)"
            }
          >
            <input
              type="datetime-local"
              dir="ltr"
              value={form.startsAt}
              onChange={(e) => setForm({ ...form, startsAt: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field
            label={
              locale === "ar"
                ? "تاريخ ووقت انتهاء الصلاحية *"
                : "Expiration Date & Time *"
            }
          >
            <input
              type="datetime-local"
              dir="ltr"
              required
              value={form.expiresAt}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
              className={inputCls}
            />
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
          href="/coupons"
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
