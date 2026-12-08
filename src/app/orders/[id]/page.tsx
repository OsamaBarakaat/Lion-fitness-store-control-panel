"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  PackageCheck,
  Phone,
  Printer,
  RefreshCw,
  ShoppingBag,
  TicketPercent,
  Trash2,
  Truck,
  User,
  Wallet,
  XCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import {
  CenterLoader,
  CleanImage,
  ConfirmDialog,
  EmptyState,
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
  productId?: string | null;
  productName: string;
  variantLabel?: string | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  product?: {
    id: string;
    slug: string;
    sku: string;
    images: string[];
  } | null;
}

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  shippingZoneId: string;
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
  updatedAt: string;
  items: OrderItemRow[];
}

const PIPELINE_STEPS: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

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

function buildWhatsAppHref(
  phone: string,
  orderNumber: string,
  customerName: string,
  locale: "ar" | "en"
) {
  const digits = phone.replace(/\D/g, "");
  const normalized = digits.startsWith("0") ? `20${digits.slice(1)}` : digits;
  const msg =
    locale === "ar"
      ? `مرحباً ${customerName}، بخصوص طلبك رقم #${orderNumber} من لايون فيتنس ستور:`
      : `Hello ${customerName}, regarding your Lion Fitness Store order #${orderNumber}:`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(msg)}`;
}

export default function OrderDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { locale, dir, notify } = useAdmin();
  const t = dict[locale];
  const isAr = locale === "ar";
  const BackArrow = dir === "rtl" ? ArrowRight : ArrowLeft;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    if (!params?.id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<Order>(`/orders/${params.id}`);
      setOrder(data);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to load order";
      setError(msg);
      notify(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [params?.id]);

  const updateStatus = async (status: OrderStatus) => {
    if (!order || order.status === status) return;
    setUpdating(true);
    try {
      await apiFetch(`/orders/${order.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setOrder((prev) => (prev ? { ...prev, status } : prev));
      notify(isAr ? "تم تحديث حالة الطلب بنجاح" : "Order status updated");
    } catch (e: unknown) {
      notify(e instanceof Error ? e.message : "Update failed", "error");
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!order) return;
    setDeleting(true);
    try {
      await apiFetch(`/orders/${order.id}`, { method: "DELETE" });
      notify(isAr ? "تم حذف الطلب" : "Order deleted");
      router.push("/orders");
    } catch (e: unknown) {
      notify(e instanceof Error ? e.message : "Delete failed", "error");
      setDeleting(false);
    }
  };

  const { transferScreenshotUrl, cleanNotes } = useMemo(() => {
    const raw = order?.notes || "";
    const match = raw.match(/Transfer Screenshot:\s*(https?:\/\/\S+|\/\S+)/i);
    const url = match ? match[1] : null;
    const cleaned = raw
      .replace(/\|?\s*Transfer Screenshot:\s*(https?:\/\/\S+|\/\S+)/i, "")
      .trim();
    return { transferScreenshotUrl: url, cleanNotes: cleaned };
  }, [order?.notes]);

  if (loading) {
    return (
      <div className="w-full py-12">
        <CenterLoader label={t.loading} />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="w-full space-y-4">
        <Link
          href="/orders"
          className="inline-flex items-center gap-2 rounded-full bg-zinc-900 border border-zinc-800 px-4 py-2 text-xs font-bold text-zinc-300 hover:text-white transition"
        >
          <BackArrow className="w-3.5 h-3.5" />
          {t.back}
        </Link>
        <EmptyState
          icon={ShoppingBag}
          title={isAr ? "تعذر العثور على الطلب" : "Order not found"}
          description={error || (isAr ? "قد يكون الطلب محذوفاً أو غير موجود" : "This order may have been deleted")}
        />
      </div>
    );
  }

  const meta = getStatusMeta(order.status, locale);
  const StatusIcon = meta.Icon;
  const currentStepIndex = PIPELINE_STEPS.indexOf(order.status);
  const isCancelled = order.status === "CANCELLED";
  const isWallet = order.paymentMethod === "E_WALLET";

  return (
    <div className="w-full space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 rounded-full bg-zinc-900 border border-zinc-800 hover:border-zinc-700 px-4 py-2 text-xs font-bold text-zinc-300 hover:text-white transition"
          >
            <BackArrow className="w-3.5 h-3.5" />
            {t.back}
          </Link>

          <button
            onClick={load}
            className="inline-flex items-center gap-2 rounded-full bg-zinc-900 border border-zinc-800 hover:border-lime-400/50 px-4 py-2 text-xs font-bold text-lime-400 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {t.refresh}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full bg-lime-400 hover:bg-lime-300 text-black px-4 py-2 text-xs font-black transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            {isAr ? "طباعة الفاتورة" : "Print Invoice"}
          </button>

          {!isCancelled && (
            <button
              onClick={() => updateStatus("CANCELLED")}
              disabled={updating}
              className="inline-flex items-center gap-1.5 rounded-full bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 px-4 py-2 text-xs font-bold text-red-400 transition cursor-pointer disabled:opacity-50"
            >
              <XCircle className="w-3.5 h-3.5" />
              {isAr ? "إلغاء الطلب" : "Cancel Order"}
            </button>
          )}

          <button
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 hover:bg-red-500/15 border border-zinc-800 hover:border-red-500/30 px-4 py-2 text-xs font-bold text-zinc-400 hover:text-red-400 transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {t.delete}
          </button>
        </div>
      </div>

      {/* Order Header & Invoice Banner */}
      <div className="rounded-3xl bg-zinc-950 border border-zinc-900 p-6 flex flex-wrap items-start justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-black text-white tabular-nums" dir="ltr">
              #{order.orderNumber}
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${meta.cls}`}
            >
              <StatusIcon className="w-3.5 h-3.5" />
              {meta.label}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 border border-zinc-800 px-3 py-1 text-xs font-bold text-zinc-300">
              {isWallet ? (
                <Wallet className="w-3.5 h-3.5 text-sky-400" />
              ) : (
                <Banknote className="w-3.5 h-3.5 text-emerald-400" />
              )}
              {isWallet
                ? isAr
                  ? "دفع بمحفظة إلكترونية"
                  : "E-Wallet Transfer"
                : isAr
                ? "الدفع عند الاستلام"
                : "Cash on Delivery"}
            </span>
          </div>

          <p className="text-xs text-zinc-400 tabular-nums">
            {isAr ? "تاريخ الإنشاء:" : "Placed on:"}{" "}
            <span dir="ltr" className="text-zinc-300 font-semibold">
              {new Date(order.createdAt).toLocaleString(isAr ? "ar-EG" : "en-GB", {
                dateStyle: "full",
                timeStyle: "short",
              })}
            </span>
          </p>
        </div>

        <div className="text-end">
          <p className="text-xs text-zinc-500 font-semibold">
            {isAr ? "الإجمالي المستحق" : "Grand Total"}
          </p>
          <p className="text-3xl font-black text-lime-400 tabular-nums mt-0.5">
            {Number(order.total).toLocaleString()} {t.egp}
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            {order.items.reduce((sum, it) => sum + it.quantity, 0)}{" "}
            {isAr ? "قطع إجمالاً" : "total units"}
          </p>
        </div>
      </div>

      {/* Interactive Fulfillment Stepper */}
      <div className="rounded-3xl bg-zinc-950 border border-zinc-900 p-6 print:hidden">
        <div className="flex items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-sm font-black text-white">
              {isAr ? "مراحل تنفيذ الطلب" : "Fulfillment Pipeline"}
            </h2>
            <p className="text-xs text-zinc-500">
              {isAr
                ? "اضغط على أي مرحلة لتحديث حالة الطلب فوراً"
                : "Click any stage below to update the order status"}
            </p>
          </div>
          {updating && (
            <span className="text-xs text-lime-400 font-bold">
              {isAr ? "جاري التحديث..." : "Updating..."}
            </span>
          )}
        </div>

        {isCancelled ? (
          <div className="rounded-2xl bg-red-500/10 border border-red-500/30 p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-red-400">
              <XCircle className="w-5 h-5 shrink-0" />
              <div>
                <p className="text-sm font-bold">
                  {isAr ? "تم إلغاء هذا الطلب" : "This order has been cancelled"}
                </p>
                <p className="text-xs text-red-300/80">
                  {isAr
                    ? "يمكنك إعادة تفعيله إلى قيد الانتظار إذا لزم الأمر"
                    : "You can reopen it back to Pending if needed"}
                </p>
              </div>
            </div>
            <button
              onClick={() => updateStatus("PENDING")}
              disabled={updating}
              className="rounded-full bg-zinc-900 border border-zinc-700 hover:border-lime-400 px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
            >
              {isAr ? "إعادة إلى قيد الانتظار" : "Reopen as Pending"}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {PIPELINE_STEPS.map((step, idx) => {
              const sMeta = getStatusMeta(step, locale);
              const Icon = sMeta.Icon;
              const isCompleted = currentStepIndex >= idx;
              const isCurrent = order.status === step;
              return (
                <button
                  key={step}
                  onClick={() => updateStatus(step)}
                  disabled={updating}
                  className={`flex flex-col items-center justify-center gap-2 rounded-2xl border p-4 text-center transition cursor-pointer disabled:opacity-60 ${
                    isCurrent
                      ? "bg-lime-400/15 border-lime-400 text-lime-400 shadow-[0_0_20px_rgba(163,230,53,0.12)]"
                      : isCompleted
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                      : "bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-white"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-xs font-bold">{sMeta.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Content Grid: Items + Customer & Financials */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left / Main 2 cols: Ordered Items + Financial Summary */}
        <div className="xl:col-span-2 space-y-6">
          <div className="rounded-3xl bg-zinc-950 border border-zinc-900 p-6 space-y-4">
            <h2 className="text-base font-black text-white flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-lime-400" />
              {isAr ? "المنتجات المطلوبة" : "Ordered Items"} ({order.items.length})
            </h2>

            <div className="divide-y divide-zinc-900">
              {order.items.map((it) => {
                const thumb = it.product?.images?.[0] || "/images/placeholder.png";
                return (
                  <div
                    key={it.id}
                    className="py-4 first:pt-0 last:pb-0 flex flex-wrap sm:flex-nowrap items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 shrink-0">
                        <CleanImage
                          src={thumb}
                          alt={it.productName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <p className="text-sm font-bold text-white truncate">{it.productName}</p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                          {it.variantLabel && (
                            <span className="rounded-md bg-zinc-900 border border-zinc-800 px-2 py-0.5 text-[11px] text-zinc-300">
                              {it.variantLabel}
                            </span>
                          )}
                          {it.product?.sku && (
                            <span className="text-[11px] text-zinc-500 tabular-nums" dir="ltr">
                              SKU: {it.product.sku}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 shrink-0 text-end">
                      <div className="text-xs text-zinc-400 tabular-nums">
                        <span>{it.quantity} × </span>
                        <span>
                          {Number(it.unitPrice).toLocaleString()} {t.egp}
                        </span>
                      </div>
                      <div className="text-sm font-black text-lime-400 tabular-nums min-w-[90px]">
                        {Number(it.totalPrice).toLocaleString()} {t.egp}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Financial Breakdown */}
            <div className="border-t border-zinc-900 pt-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between text-zinc-400">
                <span>{isAr ? "المجموع الفرعي" : "Subtotal"}</span>
                <span className="font-bold text-zinc-200 tabular-nums">
                  {Number(order.subtotal).toLocaleString()} {t.egp}
                </span>
              </div>

              <div className="flex items-center justify-between text-zinc-400">
                <span>{isAr ? "رسوم الشحن" : "Shipping Fee"}</span>
                <span className="font-bold text-zinc-200 tabular-nums">
                  {Number(order.shippingFee) === 0
                    ? isAr
                      ? "مجاني"
                      : "Free"
                    : `${Number(order.shippingFee).toLocaleString()} ${t.egp}`}
                </span>
              </div>

              {Number(order.discountAmount) > 0 && (
                <div className="flex items-center justify-between text-lime-400">
                  <span className="inline-flex items-center gap-1.5">
                    <TicketPercent className="w-4 h-4" />
                    {isAr ? "خصم الكوبون" : "Coupon Discount"}
                    {order.couponCode ? ` (${order.couponCode})` : ""}
                  </span>
                  <span className="font-bold tabular-nums">
                    -{Number(order.discountAmount).toLocaleString()} {t.egp}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-zinc-900 pt-3 text-base font-black text-white">
                <span>{isAr ? "الإجمالي النهائي" : "Grand Total"}</span>
                <span className="text-xl text-lime-400 tabular-nums">
                  {Number(order.total).toLocaleString()} {t.egp}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 col: Customer, Delivery & Transfer Proof */}
        <div className="space-y-6">
          <div className="rounded-3xl bg-zinc-950 border border-zinc-900 p-6 space-y-5">
            <h2 className="text-base font-black text-white flex items-center gap-2">
              <User className="w-4 h-4 text-lime-400" />
              {isAr ? "بيانات العميل والتوصيل" : "Customer & Delivery"}
            </h2>

            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-zinc-500">{isAr ? "الاسم" : "Customer Name"}</p>
                <p className="font-bold text-white mt-0.5">{order.customerName}</p>
              </div>

              <div>
                <p className="text-xs text-zinc-500">{isAr ? "رقم الهاتف" : "Phone Number"}</p>
                <p className="font-bold text-zinc-200 mt-0.5 tabular-nums" dir="ltr">
                  {order.customerPhone}
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-2 print:hidden">
                  <a
                    href={`tel:${order.customerPhone}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-3 py-1.5 text-xs font-bold text-zinc-200 transition"
                  >
                    <Phone className="w-3.5 h-3.5 text-sky-400" />
                    {isAr ? "اتصال مباشر" : "Call"}
                  </a>
                  <a
                    href={buildWhatsAppHref(
                      order.customerPhone,
                      order.orderNumber,
                      order.customerName,
                      locale
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-3 py-1.5 text-xs font-bold text-emerald-400 transition"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    {isAr ? "مراسلة واتساب" : "WhatsApp"}
                  </a>
                </div>
              </div>

              {order.customerEmail && (
                <div>
                  <p className="text-xs text-zinc-500">
                    {isAr ? "البريد الإلكتروني" : "Email Address"}
                  </p>
                  <p className="font-semibold text-zinc-300 mt-0.5 flex items-center gap-1.5" dir="ltr">
                    <Mail className="w-3.5 h-3.5 text-zinc-500" />
                    {order.customerEmail}
                  </p>
                </div>
              )}

              <div className="pt-2 border-t border-zinc-900">
                <p className="text-xs text-zinc-500 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-lime-400" />
                  {isAr ? "عنوان التوصيل" : "Shipping Address"}
                </p>
                <p className="font-bold text-white mt-1">{order.city}</p>
                <p className="text-zinc-300 text-xs leading-relaxed mt-0.5">{order.address}</p>
              </div>

              {cleanNotes && (
                <div className="pt-2 border-t border-zinc-900">
                  <p className="text-xs text-zinc-500">
                    {isAr ? "ملاحظات العميل" : "Order Notes"}
                  </p>
                  <p className="mt-1 rounded-xl bg-black/60 border border-zinc-900 p-3 text-xs text-zinc-300 leading-relaxed">
                    {cleanNotes}
                  </p>
                </div>
              )}
            </div>
          </div>

          {transferScreenshotUrl && (
            <div className="rounded-3xl bg-zinc-950 border border-sky-500/30 p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-black text-sky-400 flex items-center gap-2">
                  <Wallet className="w-4 h-4" />
                  {isAr ? "إيصال التحويل الإلكتروني" : "E-Wallet Transfer Proof"}
                </h3>
                <a
                  href={transferScreenshotUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-sky-400 hover:underline print:hidden"
                >
                  {isAr ? "فتح بالحجم الكامل" : "Open Full"}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="rounded-2xl overflow-hidden border border-zinc-800 bg-black">
                <CleanImage
                  src={transferScreenshotUrl}
                  alt="Transfer proof"
                  className="w-full max-h-80 object-contain"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        itemName={`#${order.orderNumber}`}
        loading={deleting}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
