"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Plus, Pencil, Trash2, Eye, EyeOff, Search, Package } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import {
  CardSkeletonGrid,
  CleanImage,
  ConfirmDialog,
  EmptyState,
  Pagination,
  SectionHeader,
  inputCls,
} from "@/components/ui/Controls";

interface Product {
  id: string;
  slug: string;
  sku: string;
  vertical: "supplements" | "healthy_meals" | "equipment";
  nameEn: string;
  nameAr: string;
  price: number;
  salePrice?: number | null;
  discountPercent?: number | null;
  isHotDeal: boolean;
  isNewArrival: boolean;
  isBundle: boolean;
  isVisible: boolean;
  stock: number;
  images: string[];
  brand?: { name: string };
  category?: { nameEn: string; nameAr: string };
}

const PAGE_SIZE = 8;

function ProductsPageInner() {
  const searchParams = useSearchParams();
  const initialVertical = searchParams.get("vertical") || "all";
  const { locale, notify } = useAdmin();
  const t = dict[locale];

  const [verticalFilter, setVerticalFilter] = useState<string>(initialVertical);
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setVerticalFilter(searchParams.get("vertical") || "all");
    setPage(1);
  }, [searchParams]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const prods = await apiFetch<Product[]>("/products?includeHidden=true");
      setProducts(prods);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Failed to load", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const toggleVisibility = async (p: Product) => {
    await apiFetch(`/products/${p.id}`, {
      method: "PATCH",
      body: JSON.stringify({ isVisible: !p.isVisible }),
    });
    notify(
      !p.isVisible
        ? locale === "ar"
          ? "تم إظهار المنتج للمستخدمين"
          : "Product is now visible"
        : locale === "ar"
          ? "تم إخفاء المنتج"
          : "Product hidden"
    );
    loadAll();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/products/${deleteTarget.id}`, { method: "DELETE" });
      notify(locale === "ar" ? "تم الحذف بنجاح" : "Deleted successfully");
      setDeleteTarget(null);
      loadAll();
    } catch (e) {
      notify(e instanceof Error ? e.message : "Delete failed", "error");
    } finally {
      setDeleting(false);
    }
  };

  const filtered = products.filter((p) => {
    if (verticalFilter !== "all" && p.vertical !== verticalFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        p.nameEn.toLowerCase().includes(q) ||
        p.nameAr.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const verticalBadge = (v: Product["vertical"]) => {
    if (v === "healthy_meals") return t.healthyMeals;
    if (v === "equipment") return t.equipment;
    return t.supplements;
  };

  return (
    <div>
      <SectionHeader
        title={t.productsTitle}
        subtitle={t.productsSub}
        action={
          <Link
            href={
              verticalFilter !== "all"
                ? `/products/new?vertical=${verticalFilter}`
                : "/products/new"
            }
            className="inline-flex items-center gap-2 rounded-full bg-[#D9FF00] px-5 py-2.5 text-xs font-black text-[#070A07] hover:bg-[#e7ff5e] transition"
          >
            <Plus className="h-4 w-4" />
            <span>{t.addProduct}</span>
          </Link>
        }
      />

      {/* Filter & Search Bar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: t.all },
            { id: "supplements", label: t.supplements },
            { id: "healthy_meals", label: t.healthyMeals },
            { id: "equipment", label: t.equipment },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setVerticalFilter(tab.id);
                setPage(1);
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                verticalFilter === tab.id
                  ? "bg-[#D9FF00] text-[#070A07]"
                  : "border border-[#1F2B1F] bg-[#111611] text-[#94A394] hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute start-3 top-2.5 h-4 w-4 text-[#667766]" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={t.search}
            className={`${inputCls} ps-9 py-2 text-xs`}
          />
        </div>
      </div>

      {/* Product Cards Grid */}
      {loading ? (
        <CardSkeletonGrid
          count={8}
          cols="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        />
      ) : paginated.length === 0 ? (
        <EmptyState
          icon={Package}
          title={t.noItems}
          description={
            locale === "ar"
              ? "جرب تغيير كلمات البحث أو إضافة منتج جديد."
              : "Try adjusting your search/filter or add a new item."
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {paginated.map((p) => (
            <div
              key={p.id}
              className="group flex flex-col overflow-hidden rounded-3xl border border-[#1F2B1F] bg-[#111611] transition-all duration-200 hover:border-[#D9FF00]/50 hover:-translate-y-0.5"
            >
              {/* Clean Image Stage */}
              <div className="relative h-48 w-full bg-[#0B0F0B] p-4 flex items-center justify-center overflow-hidden">
                <CleanImage
                  src={p.images?.[0]}
                  alt={locale === "ar" ? p.nameAr : p.nameEn}
                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute top-3 start-3 rounded-full bg-[#070A07]/85 border border-[#243424] px-2.5 py-0.5 text-[10px] font-black text-[#D9FF00] backdrop-blur-xs">
                  {verticalBadge(p.vertical)}
                </span>
                {p.discountPercent ? (
                  <span className="absolute top-3 end-3 rounded-full bg-red-600 px-2.5 py-0.5 text-[10px] font-black text-white">
                    -{p.discountPercent}%
                  </span>
                ) : null}
              </div>

              {/* Card Body */}
              <div className="flex-1 flex flex-col justify-between p-4 space-y-3">
                <div>
                  <div className="flex items-center justify-between text-[10px] font-bold text-[#94A394]">
                    <span>{p.brand?.name}</span>
                    <span>{p.sku}</span>
                  </div>
                  <h3 className="mt-1 line-clamp-2 text-sm font-black text-white leading-snug">
                    {locale === "ar" ? p.nameAr : p.nameEn}
                  </h3>
                </div>

                <div className="space-y-3">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-base font-black text-[#D9FF00]">
                        {p.salePrice ?? p.price} {t.egp}
                      </span>
                      {p.salePrice && (
                        <span className="ms-1.5 text-xs line-through text-[#667766]">
                          {p.price}
                        </span>
                      )}
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        p.stock > 0
                          ? "bg-[#0B3D1C] text-[#24D800]"
                          : "bg-red-950 text-red-300"
                      }`}
                    >
                      {t.stock}: {p.stock}
                    </span>
                  </div>

                  {/* Card Actions */}
                  <div className="flex items-center justify-between border-t border-[#1F2B1F] pt-3">
                    <button
                      type="button"
                      onClick={() => toggleVisibility(p)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                        p.isVisible
                          ? "bg-[#0B3D1C]/60 text-[#24D800]"
                          : "bg-[#1F2B1F] text-[#94A394]"
                      }`}
                    >
                      {p.isVisible ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                      <span>{p.isVisible ? t.visible : t.hidden}</span>
                    </button>

                    <div className="flex items-center gap-1">
                      <Link
                        href={`/products/${p.id}/edit`}
                        className="rounded-xl border border-[#243424] bg-[#0B0F0B] p-2 text-[#E5EAE5] hover:border-[#D9FF00] hover:text-[#D9FF00] transition"
                        title={t.edit}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
                        className="rounded-xl border border-[#243424] bg-[#0B0F0B] p-2 text-[#94A394] hover:border-red-500/50 hover:text-red-400 transition"
                        title={t.delete}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination
        page={safePage}
        totalPages={totalPages}
        totalItems={filtered.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        itemName={
          deleteTarget
            ? locale === "ar"
              ? deleteTarget.nameAr
              : deleteTarget.nameEn
            : undefined
        }
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="text-xs text-[#94A394]">Loading...</div>}>
      <ProductsPageInner />
    </Suspense>
  );
}
