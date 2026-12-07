"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import {
  CleanImage,
  ConfirmDialog,
  SectionHeader,
} from "@/components/ui/Controls";
import { BrandPayload } from "@/components/forms/BrandForm";

export default function BrandsPage() {
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const [brands, setBrands] = useState<BrandPayload[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<BrandPayload | null>(null);

  const load = async () => {
    setBrands(await apiFetch<BrandPayload[]>("/brands?includeHidden=true"));
  };

  useEffect(() => {
    load().catch((e) => notify(e.message, "error"));
  }, []);

  const confirmDelete = async () => {
    if (!deleteTarget?.id) return;
    await apiFetch(`/brands/${deleteTarget.id}`, { method: "DELETE" });
    notify(locale === "ar" ? "تم حذف البراند" : "Brand deleted");
    setDeleteTarget(null);
    load();
  };

  return (
    <div>
      <SectionHeader
        title={t.brandsTitle}
        subtitle={t.brandsSub}
        action={
          <Link
            href="/brands/new"
            className="inline-flex items-center gap-2 rounded-full bg-[#D9FF00] px-5 py-2.5 text-xs font-black text-[#070A07]"
          >
            <Plus className="h-4 w-4" />
            <span>{t.addBrand}</span>
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {brands.map((b) => (
          <div
            key={b.id}
            className="flex items-center justify-between rounded-3xl border border-[#1F2B1F] bg-[#111611] p-4 hover:border-[#2C3E2C] transition"
          >
            <div className="flex items-center gap-3">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#243424] bg-[#070A07] font-black text-xs overflow-hidden p-1.5"
                style={{ color: b.accentColor }}
              >
                {b.logoImage ? (
                  <CleanImage
                    src={b.logoImage}
                    alt={b.name}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  b.logoText
                )}
              </div>
              <div>
                <p className="text-sm font-black text-white">{b.name}</p>
                <p className="text-[11px] text-[#94A394]">
                  {locale === "ar" ? b.countryAr : b.countryEn} •{" "}
                  <span
                    className={
                      b.isVisible ? "text-[#24D800]" : "text-red-400"
                    }
                  >
                    {b.isVisible ? t.visible : t.hidden}
                  </span>
                </p>
              </div>
            </div>
            <div className="flex gap-1">
              <Link
                href={`/brands/${b.id}/edit`}
                className="rounded-xl p-2 text-[#94A394] hover:bg-white/10 hover:text-white"
              >
                <Pencil className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => setDeleteTarget(b)}
                className="rounded-xl p-2 text-[#94A394] hover:bg-red-500/10 hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        itemName={deleteTarget?.name}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
