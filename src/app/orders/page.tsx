"use client";

import React, { useEffect, useState } from "react";
import { ShoppingBag } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import {
  CenterLoader,
  EmptyState,
  SectionHeader,
} from "@/components/ui/Controls";

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  city: string;
  total: number;
  status: string;
  createdAt: string;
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

  const load = async () => {
    setLoading(true);
    try {
      setOrders(await apiFetch<Order[]>("/orders"));
    } catch (e) {
      notify(e instanceof Error ? e.message : "Failed to load", "error");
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
            ? "متابعة طلبات العملاء وتحديث حالة التوصيل"
            : "Track customer orders and update fulfillment status."
        }
      />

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
        <div className="space-y-3">
          {orders.map((o) => (
            <div
              key={o.id}
              className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-[#1F2B1F] bg-[#111611] p-4"
            >
              <div>
                <p className="text-sm font-black text-white">
                  #{o.orderNumber} — {o.customerName}
                </p>
                <p className="text-xs text-[#94A394]">
                  {o.customerPhone} • {o.city} • {o.total} {t.egp}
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
          ))}
        </div>
      )}
    </div>
  );
}
