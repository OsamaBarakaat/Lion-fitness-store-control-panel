"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Mail,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  ShoppingBag,
  Trash2,
  UserCheck,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import {
  CenterLoader,
  ConfirmDialog,
  EmptyState,
  Pagination,
  SectionHeader,
  ToggleSwitch,
  inputCls,
} from "@/components/ui/Controls";

interface CustomerRow {
  id: string;
  email: string;
  fullName?: string | null;
  phone?: string | null;
  provider: string;
  isActive: boolean;
  createdAt: string;
  _count?: { orders: number };
  orders?: Array<{ total: number; status: string }>;
}

const PAGE_SIZE = 10;

export default function CustomersPage() {
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const isAr = locale === "ar";

  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<CustomerRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiFetch<CustomerRow[]>("/customers");
      setCustomers(Array.isArray(data) ? data : []);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Failed to load customers", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleActive = async (c: CustomerRow, isActive: boolean) => {
    try {
      await apiFetch(`/customers/${c.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
      });
      setCustomers((prev) =>
        prev.map((row) => (row.id === c.id ? { ...row, isActive } : row))
      );
      notify(isAr ? "تم تحديث حالة العميل" : "Customer status updated");
    } catch (e) {
      notify(e instanceof Error ? e.message : "Update failed", "error");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/customers/${deleteTarget.id}`, { method: "DELETE" });
      setCustomers((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      notify(isAr ? "تم حذف العميل" : "Customer deleted");
      setDeleteTarget(null);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Delete failed", "error");
    } finally {
      setDeleting(false);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        (c.fullName || "").toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone || "").toLowerCase().includes(q)
    );
  }, [customers, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  useEffect(() => {
    setPage(1);
  }, [search]);

  return (
    <div className="w-full space-y-6">
      <SectionHeader
        title={isAr ? "العملاء" : "Customers"}
        subtitle={
          isAr
            ? "قاعدة بيانات عملاء المتجر المنفصلة عن المديرين مع أرقام الهواتف وطلباتهم"
            : "Storefront customers separated from Admin accounts, with verified phone numbers & order stats"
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

      <div className="relative">
        <Search className="w-4 h-4 text-zinc-500 absolute top-1/2 -translate-y-1/2 start-3.5" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={
            isAr
              ? "ابحث بالاسم، البريد الإلكتروني، أو رقم الهاتف..."
              : "Search by name, email, or phone..."
          }
          className={`${inputCls} ps-10`}
        />
      </div>

      {loading ? (
        <CenterLoader label={t.loading} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={UserCheck}
          title={isAr ? "لا يوجد عملاء بعد" : "No customers yet"}
          description={
            isAr
              ? "سيظهر هنا كل عميل يسجل في المتجر سواء بالبريد أو جوجل أو فيسبوك"
              : "Customers registering via Email, Google, or Facebook will appear here"
          }
        />
      ) : (
        <div className="space-y-3">
          {paginated.map((c) => {
            const totalSpent = (c.orders || [])
              .filter((o) => o.status !== "CANCELLED")
              .reduce((sum, o) => sum + Number(o.total || 0), 0);
            const digits = (c.phone || "").replace(/\D/g, "");
            const waNumber = digits.startsWith("0") ? `20${digits.slice(1)}` : digits;

            return (
              <div
                key={c.id}
                className="rounded-2xl bg-zinc-950 border border-zinc-900 p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-black text-white">
                      {c.fullName || c.email.split("@")[0]}
                    </span>
                    <span className="rounded-full bg-zinc-900 border border-zinc-800 px-2.5 py-0.5 text-[10px] font-bold text-lime-400">
                      {c.provider}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-zinc-900 border border-zinc-800 px-2.5 py-0.5 text-[10px] font-bold text-zinc-300 tabular-nums">
                      <ShoppingBag className="w-3 h-3 text-lime-400" />
                      {c._count?.orders ?? 0} {isAr ? "طلبات" : "orders"} •{" "}
                      {totalSpent.toLocaleString()} {t.egp}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400">
                    <span className="inline-flex items-center gap-1.5" dir="ltr">
                      <Mail className="w-3.5 h-3.5 text-zinc-500" />
                      {c.email}
                    </span>
                    {c.phone ? (
                      <span className="inline-flex items-center gap-1.5 text-lime-400 font-bold" dir="ltr">
                        <Phone className="w-3.5 h-3.5" />
                        <span className="tabular-nums">{c.phone}</span>
                      </span>
                    ) : (
                      <span className="text-amber-400 font-semibold">
                        {isAr ? "بانتظار إدخال رقم الهاتف" : "Phone pending"}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {c.phone && (
                    <>
                      <a
                        href={`tel:${c.phone}`}
                        className="inline-flex items-center gap-1 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-3 py-1.5 text-xs font-bold text-zinc-200 transition"
                      >
                        <Phone className="w-3.5 h-3.5 text-sky-400" />
                        {isAr ? "اتصال" : "Call"}
                      </a>
                      <a
                        href={`https://wa.me/${waNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-3 py-1.5 text-xs font-bold text-emerald-400 transition"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        {isAr ? "واتساب" : "WhatsApp"}
                      </a>
                    </>
                  )}

                  <ToggleSwitch
                    checked={c.isActive}
                    onChange={(v) => toggleActive(c, v)}
                    label={c.isActive ? (isAr ? "نشط" : "Active") : isAr ? "معطل" : "Disabled"}
                  />

                  <button
                    onClick={() => setDeleteTarget(c)}
                    title={t.delete}
                    className="p-2 rounded-xl bg-zinc-900 hover:bg-red-500/15 border border-zinc-800 hover:border-red-500/30 text-zinc-400 hover:text-red-400 transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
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
        itemName={deleteTarget ? deleteTarget.fullName || deleteTarget.email : ""}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
