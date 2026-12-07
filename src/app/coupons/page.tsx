"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, TicketPercent, Clock } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import {
  CenterLoader,
  ConfirmDialog,
  EmptyState,
  SectionHeader,
} from "@/components/ui/Controls";
import { CouponPayload } from "@/components/forms/CouponForm";

export default function CouponsPage() {
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const [coupons, setCoupons] = useState<CouponPayload[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<CouponPayload | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setCoupons(await apiFetch<CouponPayload[]>("/coupons"));
    } catch (e) {
      notify(e instanceof Error ? e.message : "Failed to load coupons", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleActive = async (c: CouponPayload) => {
    await apiFetch(`/coupons/${c.id}`, {
      method: "PATCH",
      body: JSON.stringify({ isActive: !c.isActive }),
    });
    load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget?.id) return;
    await apiFetch(`/coupons/${deleteTarget.id}`, { method: "DELETE" });
    notify(locale === "ar" ? "تم حذف الكوبون" : "Coupon deleted");
    setDeleteTarget(null);
    load();
  };

  return (
    <div>
      <SectionHeader
        title={t.navCoupons}
        subtitle={
          locale === "ar"
            ? "إنشاء كوبونات خصم بمدة صلاحية محددة وتنتهي تلقائياً"
            : "Create promo coupons with fixed or percentage discounts and expiration dates."
        }
        action={
          <Link
            href="/coupons/new"
            className="inline-flex items-center gap-2 rounded-full bg-[#D9FF00] px-5 py-2.5 text-xs font-black text-[#070A07]"
          >
            <Plus className="h-4 w-4" />
            <span>{locale === "ar" ? "إضافة كوبون" : "Add Coupon"}</span>
          </Link>
        }
      />

      {loading ? (
        <CenterLoader />
      ) : coupons.length === 0 ? (
        <EmptyState
          icon={TicketPercent}
          title={locale === "ar" ? "لا توجد كوبونات خصم" : "No Coupons Yet"}
          description={
            locale === "ar"
              ? "أنشئ أول كوبون خصم وحدد مدة صلاحيته للعملاء."
              : "Create your first promo coupon with an expiration date."
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {coupons.map((c) => {
            const expired = new Date(c.expiresAt) <= new Date();
            return (
              <div
                key={c.id}
                className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-5 space-y-4 hover:border-[#D9FF00]/40 transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span
                      dir="ltr"
                      className="inline-block rounded-xl border border-dashed border-[#D9FF00]/60 bg-[#0B3D1C]/40 px-3 py-1 text-base font-black tracking-widest text-[#D9FF00]"
                    >
                      {c.code}
                    </span>
                    <p className="mt-2 text-xs font-bold text-white">
                      {locale === "ar"
                        ? c.titleAr || c.titleEn
                        : c.titleEn || c.titleAr}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                      expired
                        ? "bg-red-950 text-red-300"
                        : c.isActive
                          ? "bg-[#0B3D1C] text-[#24D800]"
                          : "bg-[#1F2B1F] text-[#94A394]"
                    }`}
                  >
                    {expired
                      ? locale === "ar"
                        ? "منتهي الصلاحية"
                        : "Expired"
                      : c.isActive
                        ? t.active
                        : t.inactive}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A394]">
                  <span className="font-black text-white">
                    {c.discountType === "PERCENTAGE"
                      ? `${c.discountValue}%`
                      : `${c.discountValue} ${t.egp}`}
                  </span>
                  <span>
                    {locale === "ar" ? "الاستخدام:" : "Used:"}{" "}
                    {c.usedCount ?? 0}
                    {c.maxUses ? ` / ${c.maxUses}` : ""}
                  </span>
                </div>

                <p className="flex items-center gap-1.5 text-[11px] text-[#94A394]" dir="ltr">
                  <Clock className="h-3.5 w-3.5 text-[#D9FF00]" />
                  <span>
                    Expires: {new Date(c.expiresAt).toLocaleString()}
                  </span>
                </p>

                <div className="flex items-center justify-between border-t border-[#1F2B1F] pt-3">
                  <button
                    type="button"
                    onClick={() => toggleActive(c)}
                    className="text-xs font-bold text-[#D9FF00] hover:underline"
                  >
                    {c.isActive
                      ? locale === "ar"
                        ? "تعطيل"
                        : "Disable"
                      : locale === "ar"
                        ? "تفعيل"
                        : "Enable"}
                  </button>
                  <div className="flex gap-1">
                    <Link
                      href={`/coupons/${c.id}/edit`}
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
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        itemName={deleteTarget?.code}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
