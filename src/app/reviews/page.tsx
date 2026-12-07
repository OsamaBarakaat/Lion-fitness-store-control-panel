"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  EyeOff,
  MessageSquareHeart,
  Star,
  Trash2,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import {
  CenterLoader,
  CleanImage,
  ConfirmDialog,
  EmptyState,
  SectionHeader,
} from "@/components/ui/Controls";

interface ReviewItem {
  id: string;
  author: string;
  rating: number;
  date: string;
  commentEn: string;
  commentAr: string;
  images: string[];
  isApproved: boolean;
  product?: {
    id: string;
    slug: string;
    nameEn: string;
    nameAr: string;
    images: string[];
  };
}

export default function ReviewsPage() {
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [filter, setFilter] = useState<"pending" | "approved" | "all">("pending");
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<ReviewItem | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setReviews(await apiFetch<ReviewItem[]>(`/reviews?status=${filter}`));
    } catch (e) {
      notify(e instanceof Error ? e.message : "Failed to load reviews", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [filter]);

  const handleApprove = async (id: string) => {
    await apiFetch(`/reviews/${id}/approve`, { method: "PATCH" });
    notify(
      locale === "ar"
        ? "تمت الموافقة على التقييم ونشره في المتجر"
        : "Review approved and published"
    );
    load();
  };

  const handleReject = async (id: string) => {
    await apiFetch(`/reviews/${id}/reject`, { method: "PATCH" });
    notify(locale === "ar" ? "تم إخفاء التقييم" : "Review hidden");
    load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await apiFetch(`/reviews/${deleteTarget.id}`, { method: "DELETE" });
    notify(locale === "ar" ? "تم حذف التقييم" : "Review deleted");
    setDeleteTarget(null);
    load();
  };

  return (
    <div>
      <SectionHeader
        title={t.navReviews}
        subtitle={
          locale === "ar"
            ? "مراجعة تقييمات العملاء والموافقة عليها قبل ظهورها في المتجر"
            : "Review and approve customer ratings before they appear on the storefront."
        }
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { id: "pending", en: "Pending Approval", ar: "بانتظار الموافقة" },
          { id: "approved", en: "Approved", ar: "تمت الموافقة" },
          { id: "all", en: "All", ar: "الكل" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id as typeof filter)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              filter === tab.id
                ? "bg-[#D9FF00] text-[#070A07]"
                : "border border-[#1F2B1F] bg-[#111611] text-[#94A394] hover:text-white"
            }`}
          >
            {locale === "ar" ? tab.ar : tab.en}
          </button>
        ))}
      </div>

      {loading ? (
        <CenterLoader />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={MessageSquareHeart}
          title={
            locale === "ar"
              ? "لا توجد تقييمات في هذا القسم"
              : "No Reviews Found"
          }
          description={
            locale === "ar"
              ? "عندما يضيف أي عميل تقييماً جديداً سيظهر هنا لمراجعته والموافقة عليه."
              : "When customers submit new product reviews, they will appear here for moderation."
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-5 space-y-3 hover:border-[#2C3E2C] transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <CleanImage
                    src={r.product?.images?.[0]}
                    alt={r.product?.nameEn || "Product"}
                    className="h-12 w-12 shrink-0 rounded-xl object-contain bg-[#0B0F0B] p-1 border border-[#243424]"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-black text-[#D9FF00]">
                      {locale === "ar"
                        ? r.product?.nameAr
                        : r.product?.nameEn}
                    </p>
                    <p className="text-sm font-black text-white">{r.author}</p>
                    <p className="text-[11px] text-[#94A394]">{r.date}</p>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                    r.isApproved
                      ? "bg-[#0B3D1C] text-[#24D800]"
                      : "bg-amber-950 text-amber-300"
                  }`}
                >
                  {r.isApproved
                    ? locale === "ar"
                      ? "منشور"
                      : "Approved"
                    : locale === "ar"
                      ? "بانتظار الموافقة"
                      : "Pending"}
                </span>
              </div>

              <div className="flex items-center gap-1 text-[#D9FF00]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3.5 w-3.5 ${
                      i < r.rating ? "fill-current" : "text-[#243424]"
                    }`}
                  />
                ))}
              </div>

              <p className="rounded-2xl border border-[#1F2B1F] bg-[#0B0F0B] p-3 text-xs leading-relaxed text-[#E5EAE5]">
                {locale === "ar" ? r.commentAr : r.commentEn}
              </p>

              {r.images && r.images.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {r.images.map((img, idx) => (
                    <CleanImage
                      key={idx}
                      src={img}
                      alt="Review attachment"
                      className="h-14 w-14 rounded-xl object-cover border border-[#243424]"
                    />
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between border-t border-[#1F2B1F] pt-3">
                <div className="flex gap-2">
                  {!r.isApproved ? (
                    <button
                      type="button"
                      onClick={() => handleApprove(r.id)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#0B7A2F] px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#0d8f37]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>
                        {locale === "ar" ? "موافقة ونشر" : "Approve & Publish"}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleReject(r.id)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#243424] px-3.5 py-1.5 text-[11px] font-bold text-[#94A394] hover:text-white"
                    >
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>{locale === "ar" ? "إخفاء" : "Hide"}</span>
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(r)}
                  className="rounded-xl p-2 text-[#94A394] hover:bg-red-500/10 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        itemName={deleteTarget?.author}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
