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
import { HeroSlidePayload } from "@/components/forms/CarouselForm";

export default function CarouselsPage() {
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const [slides, setSlides] = useState<HeroSlidePayload[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<HeroSlidePayload | null>(null);

  const load = async () => {
    setSlides(
      await apiFetch<HeroSlidePayload[]>("/hero-slides?includeHidden=true")
    );
  };

  useEffect(() => {
    load().catch((e) => notify(e.message, "error"));
  }, []);

  const toggleVis = async (s: HeroSlidePayload) => {
    await apiFetch(`/hero-slides/${s.id}`, {
      method: "PATCH",
      body: JSON.stringify({ isVisible: !s.isVisible }),
    });
    load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget?.id) return;
    await apiFetch(`/hero-slides/${deleteTarget.id}`, { method: "DELETE" });
    notify(locale === "ar" ? "تم حذف الشريحة" : "Slide deleted");
    setDeleteTarget(null);
    load();
  };

  return (
    <div>
      <SectionHeader
        title={t.carouselsTitle}
        subtitle={t.carouselsSub}
        action={
          <Link
            href="/carousels/new"
            className="inline-flex items-center gap-2 rounded-full bg-[#D9FF00] px-5 py-2.5 text-xs font-black text-[#070A07]"
          >
            <Plus className="h-4 w-4" />
            <span>{t.addSlide}</span>
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {slides.map((s) => (
          <div
            key={s.id}
            className="rounded-3xl border border-[#1F2B1F] bg-[#111611] overflow-hidden hover:border-[#D9FF00]/40 transition"
          >
            <div className="relative h-48 bg-[#070A07]">
              <CleanImage
                src={s.image}
                alt={s.altEn}
                className="h-full w-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070A07] via-transparent to-transparent" />
              <div className="absolute bottom-3 start-4 end-4">
                {(locale === "ar" ? s.badgeAr : s.badgeEn) && (
                  <span className="inline-block rounded-full bg-[#D9FF00] px-2.5 py-0.5 text-[10px] font-black text-[#070A07]">
                    {locale === "ar" ? s.badgeAr : s.badgeEn}
                  </span>
                )}
                <h3 className="mt-1 text-base font-black text-white">
                  {locale === "ar" ? s.titleAr : s.titleEn}
                </h3>
              </div>
            </div>
            <div className="flex items-center justify-between p-4">
              <button
                type="button"
                onClick={() => toggleVis(s)}
                className="inline-flex items-center gap-1.5 text-xs font-bold"
              >
                {s.isVisible ? (
                  <>
                    <Eye className="h-4 w-4 text-[#24D800]" />
                    <span className="text-[#24D800]">{t.visible}</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-4 w-4 text-[#94A394]" />
                    <span className="text-[#94A394]">{t.hidden}</span>
                  </>
                )}
              </button>
              <div className="flex gap-1.5">
                <Link
                  href={`/carousels/${s.id}/edit`}
                  className="rounded-xl p-2 text-[#94A394] hover:bg-white/10 hover:text-white"
                >
                  <Pencil className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(s)}
                  className="rounded-xl p-2 text-[#94A394] hover:bg-red-500/10 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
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
