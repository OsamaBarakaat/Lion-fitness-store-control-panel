"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, Eye, EyeOff } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import {
  CleanImage,
  ConfirmDialog,
  SectionHeader,
} from "@/components/ui/Controls";
import { OfferPayload } from "@/components/forms/OfferForm";

export default function OffersPage() {
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const [offers, setOffers] = useState<OfferPayload[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<OfferPayload | null>(null);

  const load = async () => {
    setOffers(await apiFetch<OfferPayload[]>("/offers?includeHidden=true"));
  };

  useEffect(() => {
    load().catch((e) => notify(e.message, "error"));
  }, []);

  const toggleVis = async (o: OfferPayload) => {
    await apiFetch(`/offers/${o.id}`, {
      method: "PATCH",
      body: JSON.stringify({ isVisible: !o.isVisible }),
    });
    load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget?.id) return;
    await apiFetch(`/offers/${deleteTarget.id}`, { method: "DELETE" });
    notify(locale === "ar" ? "تم الحذف بنجاح" : "Deleted");
    setDeleteTarget(null);
    load();
  };

  return (
    <div>
      <SectionHeader
        title={t.offersTitle}
        subtitle={t.offersSub}
        action={
          <Link
            href="/offers/new"
            className="inline-flex items-center gap-2 rounded-full bg-[#D9FF00] px-5 py-2.5 text-xs font-black text-[#070A07]"
          >
            <Plus className="h-4 w-4" />
            <span>{t.addOffer}</span>
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {offers.map((o) => (
          <div
            key={o.id}
            className="rounded-3xl border border-[#1F2B1F] bg-[#111611] overflow-hidden flex flex-col hover:border-[#D9FF00]/40 transition"
          >
            <div className="h-40 bg-[#0B0F0B]">
              <CleanImage
                src={o.image}
                alt={o.titleEn}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#D9FF00]/15 px-2.5 py-0.5 text-[10px] font-black text-[#D9FF00]">
                    {o.type}
                  </span>
                  <span className="text-xs font-bold text-[#24D800]">
                    {locale === "ar" ? o.badgeAr : o.badgeEn}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-black text-white">
                  {locale === "ar" ? o.titleAr : o.titleEn}
                </h3>
                <p className="text-xs text-[#94A394]">
                  {locale === "ar" ? o.subtitleAr : o.subtitleEn}
                </p>
                {o.bundlePrice ? (
                  <p className="mt-2 text-sm font-black text-[#D9FF00]">
                    {o.bundlePrice} {t.egp}{" "}
                    {o.originalPrice ? (
                      <span className="text-xs line-through text-[#667766]">
                        {o.originalPrice} {t.egp}
                      </span>
                    ) : null}
                  </p>
                ) : null}
              </div>
              <div className="flex items-center justify-between border-t border-[#1F2B1F] pt-3">
                <button
                  type="button"
                  onClick={() => toggleVis(o)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#94A394] hover:text-[#D9FF00]"
                >
                  {o.isVisible ? (
                    <>
                      <Eye className="h-4 w-4 text-[#24D800]" />
                      <span className="text-[#24D800]">{t.visible}</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-4 w-4" />
                      <span>{t.hidden}</span>
                    </>
                  )}
                </button>
                <div className="flex gap-1">
                  <Link
                    href={`/offers/${o.id}/edit`}
                    className="rounded-xl p-2 text-[#94A394] hover:bg-white/10 hover:text-white"
                  >
                    <Pencil className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(o)}
                    className="rounded-xl p-2 text-[#94A394] hover:bg-red-500/10 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        itemName={
          deleteTarget
            ? locale === "ar"
              ? deleteTarget.titleAr
              : deleteTarget.titleEn
            : undefined
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
