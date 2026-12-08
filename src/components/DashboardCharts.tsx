"use client";

import React from "react";
import { BarChart3, PieChart, TrendingUp } from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";

export interface ChartOrder {
  id: string;
  total: number;
  discountAmount?: number;
  status: string;
  createdAt: string;
}

export interface ChartProduct {
  vertical: string;
  stock: number;
  category?: { nameEn: string; nameAr: string };
}

export function DashboardCharts({
  products,
  orders,
}: {
  products: ChartProduct[];
  orders: ChartOrder[];
}) {
  const { locale } = useAdmin();
  const t = dict[locale];

  // 1. Verticals Donut Breakdown
  const supCount = products.filter((p) => p.vertical === "supplements").length;
  const mealCount = products.filter((p) => p.vertical === "healthy_meals").length;
  const eqCount = products.filter((p) => p.vertical === "equipment").length;
  const totalProd = Math.max(1, supCount + mealCount + eqCount);

  const segments = [
    {
      label: t.supplements,
      count: supCount,
      pct: Math.round((supCount / totalProd) * 100),
      color: "#D9FF00",
    },
    {
      label: t.healthyMeals,
      count: mealCount,
      pct: Math.round((mealCount / totalProd) * 100),
      color: "#24D800",
    },
    {
      label: t.equipment,
      count: eqCount,
      pct: Math.round((eqCount / totalProd) * 100),
      color: "#0B7A2F",
    },
  ];

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  // 2. Revenue & Order Status Breakdown
  const totalRevenue = orders.reduce((s, o) => s + (Number(o.total) || 0), 0);
  const totalDiscounts = orders.reduce(
    (s, o) => s + (Number(o.discountAmount) || 0),
    0
  );
  const avgOrder =
    orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0;

  const statusGroups = [
    {
      key: "PENDING",
      label: locale === "ar" ? "قيد الانتظار" : "Pending",
      color: "bg-amber-400",
    },
    {
      key: "CONFIRMED",
      label: locale === "ar" ? "مؤكد" : "Confirmed",
      color: "bg-[#D9FF00]",
    },
    {
      key: "PREPARING",
      label: locale === "ar" ? "جاري التجهيز" : "Preparing",
      color: "bg-sky-400",
    },
    {
      key: "DELIVERED",
      label: locale === "ar" ? "تم التوصيل" : "Delivered",
      color: "bg-[#24D800]",
    },
  ];

  // 3. Top Categories Bar Chart
  const catCounts = new Map<string, { label: string; count: number }>();
  for (const p of products) {
    const label =
      (locale === "ar" ? p.category?.nameAr : p.category?.nameEn) ||
      p.vertical;
    const prev = catCounts.get(label);
    catCounts.set(label, { label, count: (prev?.count ?? 0) + 1 });
  }
  const topCats = Array.from(catCounts.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
  const maxCat = Math.max(1, ...topCats.map((c) => c.count));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Chart 1: Catalog Verticals Donut */}
      <div className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <PieChart className="h-5 w-5 text-[#D9FF00]" />
            <h3 className="text-sm font-black text-white">
              {locale === "ar" ? "توزيع المنتجات" : "Catalog Distribution"}
            </h3>
          </div>
          <span className="text-xs font-bold text-[#94A394]">
            {products.length} {locale === "ar" ? "منتج" : "items"}
          </span>
        </div>

        <div className="flex items-center justify-center py-2">
          <div className="relative h-36 w-36">
            <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#1F2B1F"
                strokeWidth="16"
              />
              {segments.map((seg) => {
                const segLen = (seg.count / totalProd) * circumference;
                const dashOffset = -cumulative;
                cumulative += segLen;
                return (
                  <circle
                    key={seg.label}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="16"
                    strokeDasharray={`${segLen} ${circumference}`}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-500"
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-black text-white">
                {products.length}
              </span>
              <span className="text-[10px] font-bold uppercase text-[#94A394]">
                {locale === "ar" ? "إجمالي" : "Total"}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          {segments.map((seg) => (
            <div
              key={seg.label}
              className="flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="font-bold text-[#E5EAE5]">{seg.label}</span>
              </div>
              <span className="font-black text-white">
                {seg.count} ({seg.pct}%)
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Chart 2: Revenue & Orders Analytics */}
      <div className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <TrendingUp className="h-5 w-5 text-[#D9FF00]" />
            <h3 className="text-sm font-black text-white">
              {locale === "ar" ? "المبيعات والطلبات" : "Sales & Orders"}
            </h3>
          </div>
          <span className="rounded-full bg-[#0B3D1C] px-2.5 py-0.5 text-[10px] font-black text-[#D9FF00]">
            {orders.length} {locale === "ar" ? "طلب" : "orders"}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl border border-[#1F2B1F] bg-[#0B0F0B] p-3">
            <p className="text-[10px] font-bold text-[#94A394]">
              {locale === "ar" ? "الإيرادات" : "Revenue"}
            </p>
            <p className="mt-1 text-sm font-black text-[#D9FF00]">
              {totalRevenue.toLocaleString()} {t.egp}
            </p>
          </div>
          <div className="rounded-2xl border border-[#1F2B1F] bg-[#0B0F0B] p-3">
            <p className="text-[10px] font-bold text-[#94A394]">
              {locale === "ar" ? "متوسط الطلب" : "Avg Order"}
            </p>
            <p className="mt-1 text-sm font-black text-white">
              {avgOrder.toLocaleString()} {t.egp}
            </p>
          </div>
          <div className="rounded-2xl border border-[#1F2B1F] bg-[#0B0F0B] p-3">
            <p className="text-[10px] font-bold text-[#94A394]">
              {locale === "ar" ? "خصم الكوبونات" : "Coupons"}
            </p>
            <p className="mt-1 text-sm font-black text-[#24D800]">
              {totalDiscounts.toLocaleString()} {t.egp}
            </p>
          </div>
        </div>

        <div className="space-y-3 pt-1">
          {statusGroups.map((st) => {
            const count = orders.filter((o) => o.status === st.key).length;
            const pct =
              orders.length > 0 ? Math.round((count / orders.length) * 100) : 0;
            return (
              <div key={st.key} className="space-y-1">
                <div className="flex justify-between text-[11px] font-bold">
                  <span className="text-[#C2CEC2]">{st.label}</span>
                  <span className="text-white">
                    {count} ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#070A07]">
                  <div
                    className={`h-full rounded-full ${st.color} transition-all duration-500`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chart 3: Top Categories Bar Chart */}
      <div className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <BarChart3 className="h-5 w-5 text-[#D9FF00]" />
          <h3 className="text-sm font-black text-white">
            {locale === "ar" ? "أكثر الأقسام منتجات" : "Top Categories"}
          </h3>
        </div>

        <div className="space-y-3">
          {topCats.map((cat) => {
            const pct = Math.round((cat.count / maxCat) * 100);
            return (
              <div key={cat.label} className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span className="truncate text-[#E5EAE5]">{cat.label}</span>
                  <span className="text-[#D9FF00]">{cat.count}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#070A07]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0B7A2F] to-[#D9FF00] transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
