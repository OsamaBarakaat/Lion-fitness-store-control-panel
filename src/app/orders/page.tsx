"use client";

import React, { useEffect, useState } from "react";
import { ShoppingBag, Phone, MapPin, TicketPercent, RefreshCw } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import {
  CenterLoader,
  EmptyState,
  SectionHeader,
} from "@/components/ui/Controls";

interface OrderItemRow {
  id: string;
  productName: string;
  variantLabel?: string | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  city: string;
  address: string;
  notes?: string | null;
  subtotal: number;
  shippingFee: number;
  couponCode?: string | null;
  discountAmount?: number;
  total: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
  items: OrderItemRow[];
}

const STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

export default function OrdersPage() {
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setOrders(await apiFetch<Order[]>("/orders"));
    } catch (e) {
      const msg =
        e instanceof Error
          ? e.message
          : locale === "ar"
            ? "تعذر تحميل الطلبات، يرجى المحاولة مرة أخرى."
            : "Unable to load orders. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    await apiFetch(`/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    notify(locale === "ar" ? "تم تحديث حالة الطلب" : "Order status updated");
    load();
  };

  return (
    <div>
      <SectionHeader
        title={t.navOrders}
        subtitle={
          locale === "ar"
            ? "متابعة طلبات العملاء وتفاصيل المنتجات وحالة التوصيل"
            : "Track customer orders, items, coupons, and update fulfillment status."
        }
        action={
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-2 rounded-full border border-[#243424] bg-[#111611] px-4 py-2 text-xs font-bold text-[#D9FF00] hover:border-[#D9FF00]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{t.refresh}</span>
          </button>
        }
      />

      {error && (
        <div className="mb-4 flex items-center justify-between rounded-2xl border border-red-500/40 bg-red-950/30 p-4 text-xs text-red-200">
          <span>{error}</span>
          <button
            type="button"
            onClick={load}
            className="rounded-full bg-red-500 px-3 py-1 font-bold text-white"
          >
            {locale === "ar" ? "إعادة المحاولة" : "Retry"}
          </button>
        </div>
      )}

      {loading ? (
        <CenterLoader />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title={locale === "ar" ? "لا توجد طلبات حتى الآن" : "No Orders Yet"}
          description={
            locale === "ar"
              ? "عندما يقوم العملاء بإتمام الطلب من المتجر ستظهر الطلبات هنا."
              : "Customer orders placed on the storefront will appear here."
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div
              key={o.id}
              className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-5 space-y-4 hover:border-[#2C3E2C] transition"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#0B3D1C] px-3 py-0.5 text-xs font-black text-[#D9FF00]">
                      #{o.orderNumber}
                    </span>
                    <h3 className="text-base font-black text-white">
                      {o.customerName}
                    </h3>
                    <span className="rounded-full border border-[#243424] bg-[#0B0F0B] px-2.5 py-0.5 text-[10px] font-bold text-[#94A394]">
                      {o.paymentMethod}
                    </span>
                    {o.couponCode && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#D9FF00]/15 px-2.5 py-0.5 text-[10px] font-black text-[#D9FF00]">
                        <TicketPercent className="h-3 w-3" />
                        {o.couponCode} (-{o.discountAmount} {t.egp})
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-4 text-xs text-[#94A394]">
                    <span className="inline-flex items-center gap-1" dir="ltr">
                      <Phone className="h-3.5 w-3.5 text-[#D9FF00]" />
                      {o.customerPhone}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#D9FF00]" />
                      {o.city} — {o.address}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-end">
                    <p className="text-[10px] font-bold text-[#94A394]">
                      {locale === "ar" ? "الإجمالي" : "Total"}
                    </p>
                    <p className="text-lg font-black text-[#D9FF00]">
                      {o.total} {t.egp}
                    </p>
                  </div>
                  <select
                    value={o.status}
                    onChange={(e) => updateStatus(o.id, e.target.value)}
                    className="rounded-xl border border-[#243424] bg-[#070A07] px-3 py-2 text-xs font-bold text-[#D9FF00]"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {o.items && o.items.length > 0 && (
                <div className="rounded-2xl border border-[#1F2B1F] bg-[#0B0F0B] divide-y divide-[#1F2B1F] px-4">
                  {o.items.map((it) => (
                    <div
                      key={it.id}
                      className="flex items-center justify-between py-2.5 text-xs"
                    >
                      <span className="font-bold text-white">
                        {it.productName}
                        {it.variantLabel ? ` (${it.variantLabel})` : ""} ×{" "}
                        {it.quantity}
                      </span>
                      <span className="font-black text-[#D9FF00]">
                        {it.totalPrice} {t.egp}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
