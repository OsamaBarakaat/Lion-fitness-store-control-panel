"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  RefreshCw,
  Phone,
  MapPin,
  TicketPercent,
  Search,
  Eye,
  Trash2,
  MessageCircle,
  Clock,
  CheckCircle2,
  Package,
  Truck,
  PackageCheck,
  XCircle,
  Wallet,
  Banknote,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import {
  SectionHeader,
  CenterLoader,
  EmptyState,
  Pagination,
  ConfirmDialog,
  inputCls,
} from "@/components/ui/Controls";

type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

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
  customerEmail?: string | null;
  city: string;
  address: string;
  notes?: string | null;
  subtotal: number;
  shippingFee: number;
  couponCode?: string | null;
  discountAmount: number;
  total: number;
  paymentMethod: string;
  status: OrderStatus;
  createdAt: string;
  items: OrderItemRow[];
}

const STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  PENDING: "CONFIRMED",
  CONFIRMED: "PREPARING",
  PREPARING: "OUT_FOR_DELIVERY",
  OUT_FOR_DELIVERY: "DELIVERED",
};

const PAGE_SIZE = 8;

function getStatusMeta(status: OrderStatus, locale: "ar" | "en") {
  const ar = locale === "ar";
  switch (status) {
    case "PENDING":
      return {
        label: ar ? "قيد الانتظار" : "Pending",
        cls: "bg-amber-500/15 text-amber-400 border-amber-500/30",
        Icon: Clock,
      };
    case "CONFIRMED":
      return {
        label: ar ? "مؤكد" : "Confirmed",
        cls: "bg-sky-500/15 text-sky-400 border-sky-500/30",
        Icon: CheckCircle2,
      };
    case "PREPARING":
      return {
        label: ar ? "جاري التجهيز" : "Preparing",
        cls: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
        Icon: Package,
      };
    case "OUT_FOR_DELIVERY":
      return {
        label: ar ? "في الطريق" : "Out for Delivery",
        cls: "bg-lime-500/15 text-lime-400 border-lime-500/30",
        Icon: Truck,
      };
    case "DELIVERED":
      return {
        label: ar ? "تم التوصيل" : "Delivered",
        cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
        Icon: PackageCheck,
      };
    case "CANCELLED":
      return {
        label: ar ? "ملغي" : "Cancelled",
        cls: "bg-red-500/15 text-red-400 border-red-500/30",
        Icon: XCircle,
      };
  }
}

function buildWhatsAppHref(phone: string, orderNumber: string, customerName: string, locale: "ar" | "en") {
  const digits = phone.replace(/\D/g, "");
  const normalized = digits.startsWith("0") ? `20${digits.slice(1)}` : digits;
  const msg =
    locale === "ar"
      ? `مرحباً ${customerName}، بخصوص طلبك رقم #${orderNumber} من لايون فيتنس ستور:`
      : `Hello ${customerName}, regarding your Lion Fitness Store order #${orderNumber}:`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(msg)}`;
}

export default function OrdersPage() {
  const { locale, dir, notify } = useAdmin();
  const t = dict[locale];
  const isAr = locale === "ar";

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "ALL">("ALL");
  const [paymentFilter, setPaymentFilter] = useState<"ALL" | "COD" | "E_WALLET">("ALL");
  const [page, setPage] = useState(1);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Order | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<Order[]>("/orders");
      setOrders(Array.isArray(data) ? data : []);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to load orders";
      setError(msg);
      notify(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: OrderStatus) => {
    setUpdatingId(id);
    try {
      await apiFetch(`/orders/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
      notify(isAr ? "تم تحديث حالة الطلب بنجاح" : "Order status updated");
    } catch (e: unknown) {
      notify(e instanceof Error ? e.message : "Update failed", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/orders/${deleteTarget.id}`, { method: "DELETE" });
      setOrders((prev) => prev.filter((o) => o.id !== deleteTarget.id));
      notify(isAr ? "تم حذف الطلب" : "Order deleted");
      setDeleteTarget(null);
    } catch (e: unknown) {
      notify(e instanceof Error ? e.message : "Delete failed", "error");
    } finally {
      setDeleting(false);
    }
  };

  const kpis = useMemo(() => {
    const total = orders.length;
    const pending = orders.filter((o) => o.status === "PENDING").length;
    const activeDelivery = orders.filter((o) => o.status === "OUT_FOR_DELIVERY").length;
    const revenue = orders
      .filter((o) => o.status !== "CANCELLED")
      .reduce((sum, o) => sum + Number(o.total || 0), 0);
    return { total, pending, activeDelivery, revenue };
  }, [orders]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: orders.length };
    for (const s of STATUSES) counts[s] = 0;
    for (const o of orders) {
      counts[o.status] = (counts[o.status] || 0) + 1;
    }
    return counts;
  }, [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
      if (paymentFilter !== "ALL" && o.paymentMethod !== paymentFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q) ||
        (o.couponCode || "").toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter, paymentFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = useMemo(
    () => filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filtered, safePage]
  );

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, paymentFilter]);

  const ArrowNext = dir === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <div className="w-full space-y-6">
      <SectionHeader
        title={t.navOrders}
        subtitle={
          isAr
            ? "متابعة طلبات العملاء، تفاصيل التوصيل، حالات الشحن، والفواتير"
            : "Manage customer orders, delivery details, fulfillment pipeline, and invoices"
        }
        action={
          <button
            onClick={load}
            disabled={loading}
            className="flex items-center gap-2 rounded-full bg-zinc-900 border border-zinc-800 hover:border-lime-400/50 px-4 py-2 text-xs font-bold text-lime-400 transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            {t.refresh}
          </button>
        }
      />

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-zinc-950 border border-zinc-900 p-4">
          <p className="text-xs text-zinc-500 font-semibold">
            {isAr ? "إجمالي الطلبات" : "Total Orders"}
          </p>
          <p className="text-2xl font-black text-white mt-1 tabular-nums">{kpis.total}</p>
        </div>
        <div className="rounded-2xl bg-zinc-950 border border-amber-500/20 p-4">
          <p className="text-xs text-amber-400/80 font-semibold">
            {isAr ? "قيد الانتظار" : "Pending Review"}
          </p>
          <p className="text-2xl font-black text-amber-400 mt-1 tabular-nums">{kpis.pending}</p>
        </div>
        <div className="rounded-2xl bg-zinc-950 border border-lime-500/20 p-4">
          <p className="text-xs text-lime-400/80 font-semibold">
            {isAr ? "في الطريق للتوصيل" : "Out for Delivery"}
          </p>
          <p className="text-2xl font-black text-lime-400 mt-1 tabular-nums">
            {kpis.activeDelivery}
          </p>
        </div>
        <div className="rounded-2xl bg-zinc-950 border border-emerald-500/20 p-4">
          <p className="text-xs text-emerald-400/80 font-semibold">
            {isAr ? "إجمالي الإيرادات (الفعالة)" : "Active Revenue"}
          </p>
          <p className="text-2xl font-black text-emerald-400 mt-1 tabular-nums">
            {kpis.revenue.toLocaleString()} {t.egp}
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="rounded-2xl bg-zinc-950 border border-zinc-900 p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute top-1/2 -translate-y-1/2 start-3.5" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                isAr
                  ? "ابحث برقم الطلب، اسم العميل، الهاتف، المنطقة، أو الكوبون..."
                  : "Search by order #, customer, phone, city, or coupon..."
              }
              className={`${inputCls} ps-10`}
            />
          </div>

          <div className="flex items-center gap-2">
            {(["ALL", "COD", "E_WALLET"] as const).map((pm) => {
              const active = paymentFilter === pm;
              const label =
                pm === "ALL"
                  ? isAr
                    ? "كل طرق الدفع"
                    : "All Payments"
                  : pm === "COD"
                  ? isAr
                    ? "الدفع عند الاستلام"
                    : "Cash on Delivery"
                  : isAr
                  ? "محفظة إلكترونية"
                  : "E-Wallet";
              return (
                <button
                  key={pm}
                  onClick={() => setPaymentFilter(pm)}
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer whitespace-nowrap ${
                    active
                      ? "bg-lime-400 text-black border-lime-400"
                      : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {(["ALL", ...STATUSES] as const).map((st) => {
            const active = statusFilter === st;
            const label =
              st === "ALL" ? (isAr ? "الكل" : "All") : getStatusMeta(st, locale).label;
            const count = statusCounts[st] ?? 0;
            return (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                  active
                    ? "bg-lime-400/15 text-lime-400 border-lime-400/50"
                    : "bg-zinc-900/70 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-zinc-200"
                }`}
              >
                <span>{label}</span>
                <span className="px-1.5 py-0.5 rounded-full bg-black/50 text-[10px] tabular-nums">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-500/10 border border-red-500/30 p-4 flex items-center justify-between gap-4">
          <p className="text-sm text-red-400">{error}</p>
          <button
            onClick={load}
            className="rounded-full bg-red-500 px-4 py-1.5 text-xs font-bold text-white cursor-pointer"
          >
            {isAr ? "إعادة المحاولة" : "Retry"}
          </button>
        </div>
      )}

      {loading ? (
        <CenterLoader label={t.loading} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title={
            orders.length === 0
              ? isAr
                ? "لا توجد طلبات حتى الآن"
                : "No orders yet"
              : isAr
              ? "لا توجد طلبات مطابقة للبحث"
              : "No matching orders"
          }
          description={
            orders.length === 0
              ? isAr
                ? "ستظهر هنا جميع الطلبات التي يقوم العملاء بإرسالها من المتجر"
                : "Customer orders placed from the storefront will appear here"
              : isAr
              ? "جرّب تغيير كلمات البحث أو الفلاتر"
              : "Try adjusting your search or filter criteria"
          }
        />
      ) : (
        <div className="space-y-4">
          {paginated.map((o) => {
            const meta = getStatusMeta(o.status, locale);
            const StatusIcon = meta.Icon;
            const nextStatus = NEXT_STATUS[o.status];
            const nextMeta = nextStatus ? getStatusMeta(nextStatus, locale) : null;
            const isWallet = o.paymentMethod === "E_WALLET";

            return (
              <div
                key={o.id}
                className="rounded-2xl bg-zinc-950 border border-zinc-900 hover:border-zinc-800 transition p-5 space-y-4"
              >
                {/* Header Row */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/orders/${o.id}`}
                        dir="ltr"
                        className="rounded-full bg-lime-400/15 hover:bg-lime-400/25 border border-lime-400/30 px-3 py-1 text-xs font-black text-lime-400 transition tabular-nums"
                      >
                        #{o.orderNumber}
                      </Link>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${meta.cls}`}
                      >
                        <StatusIcon className="w-3.5 h-3.5" />
                        {meta.label}
                      </span>

                      <span className="inline-flex items-center gap-1 rounded-full bg-zinc-900 border border-zinc-800 px-2.5 py-1 text-[11px] font-bold text-zinc-300">
                        {isWallet ? (
                          <Wallet className="w-3 h-3 text-sky-400" />
                        ) : (
                          <Banknote className="w-3 h-3 text-emerald-400" />
                        )}
                        {isWallet
                          ? isAr
                            ? "محفظة إلكترونية"
                            : "E-Wallet"
                          : isAr
                          ? "الدفع عند الاستلام"
                          : "COD"}
                      </span>

                      {o.couponCode && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-lime-400/10 border border-lime-400/30 px-2.5 py-1 text-[11px] font-bold text-lime-400">
                          <TicketPercent className="w-3 h-3" />
                          {o.couponCode} (-{o.discountAmount} {t.egp})
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400 pt-1">
                      <span className="text-sm font-bold text-white">{o.customerName}</span>
                      <span className="inline-flex items-center gap-1.5" dir="ltr">
                        <Phone className="w-3.5 h-3.5 text-lime-400" />
                        <span className="tabular-nums text-zinc-300">{o.customerPhone}</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                        {o.city} — {o.address}
                      </span>
                      <span className="text-zinc-500 tabular-nums" dir="ltr">
                        {new Date(o.createdAt).toLocaleString(isAr ? "ar-EG" : "en-GB", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    </div>
                  </div>

                  {/* Financial Total */}
                  <div className="text-end shrink-0">
                    <p className="text-[11px] text-zinc-500 font-semibold">
                      {isAr ? "الإجمالي النهائي" : "Order Total"}
                    </p>
                    <p className="text-xl font-black text-lime-400 tabular-nums">
                      {Number(o.total).toLocaleString()} {t.egp}
                    </p>
                    <p className="text-[11px] text-zinc-500 tabular-nums">
                      {isAr ? "الشحن:" : "Shipping:"}{" "}
                      {Number(o.shippingFee) === 0
                        ? isAr
                          ? "مجاني"
                          : "Free"
                        : `${o.shippingFee} ${t.egp}`}
                    </p>
                  </div>
                </div>

                {/* Items Preview */}
                <div className="rounded-xl bg-black/50 border border-zinc-900 p-3 space-y-1.5">
                  {o.items.slice(0, 3).map((it) => (
                    <div
                      key={it.id}
                      className="flex items-center justify-between gap-3 text-xs text-zinc-300"
                    >
                      <span className="truncate">
                        <span className="font-bold text-lime-400 tabular-nums">{it.quantity} ×</span>{" "}
                        {it.productName}
                        {it.variantLabel ? (
                          <span className="text-zinc-500"> ({it.variantLabel})</span>
                        ) : null}
                      </span>
                      <span className="font-bold text-zinc-200 tabular-nums shrink-0">
                        {Number(it.totalPrice).toLocaleString()} {t.egp}
                      </span>
                    </div>
                  ))}
                  {o.items.length > 3 && (
                    <p className="text-[11px] text-zinc-500 pt-1">
                      +{o.items.length - 3}{" "}
                      {isAr ? "منتجات أخرى في هذا الطلب" : "more items in this order"}
                    </p>
                  )}
                </div>

                {/* Actions Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/orders/${o.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-3.5 py-2 text-xs font-bold text-white transition"
                    >
                      <Eye className="w-3.5 h-3.5 text-lime-400" />
                      {isAr ? "عرض التفاصيل والفاتورة" : "View Details & Invoice"}
                    </Link>

                    <a
                      href={`tel:${o.customerPhone}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-3 py-2 text-xs font-bold text-zinc-300 hover:text-white transition"
                    >
                      <Phone className="w-3.5 h-3.5 text-sky-400" />
                      {isAr ? "اتصال" : "Call"}
                    </a>

                    <a
                      href={buildWhatsAppHref(o.customerPhone, o.orderNumber, o.customerName, locale)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-3 py-2 text-xs font-bold text-emerald-400 transition"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      {isAr ? "واتساب" : "WhatsApp"}
                    </a>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {nextStatus && nextMeta && (
                      <button
                        onClick={() => updateStatus(o.id, nextStatus)}
                        disabled={updatingId === o.id}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-black px-3.5 py-2 text-xs font-black transition cursor-pointer disabled:opacity-50"
                      >
                        <span>
                          {isAr ? `ترقية إلى: ${nextMeta.label}` : `Move to ${nextMeta.label}`}
                        </span>
                        <ArrowNext className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <select
                      value={o.status}
                      disabled={updatingId === o.id}
                      onChange={(e) => updateStatus(o.id, e.target.value as OrderStatus)}
                      className="rounded-xl bg-zinc-900 border border-zinc-800 px-3 py-2 text-xs font-bold text-zinc-200 focus:border-lime-400 focus:outline-none cursor-pointer disabled:opacity-50"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {getStatusMeta(s, locale).label}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => setDeleteTarget(o)}
                      title={t.delete}
                      className="p-2 rounded-xl bg-zinc-900 hover:bg-red-500/15 border border-zinc-800 hover:border-red-500/30 text-zinc-400 hover:text-red-400 transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          <Pagination
            page={safePage}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        itemName={deleteTarget ? `#${deleteTarget.orderNumber}` : ""}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
