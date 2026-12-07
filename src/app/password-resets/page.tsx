"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, KeyRound, Mail, Phone, Trash2, XCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import {
  CenterLoader,
  ConfirmDialog,
  EmptyState,
  SectionHeader,
} from "@/components/ui/Controls";

interface ResetRequest {
  id: string;
  email: string;
  fullName?: string | null;
  phone?: string | null;
  note?: string | null;
  status: "PENDING" | "RESOLVED" | "DISMISSED";
  createdAt: string;
}

export default function PasswordResetsPage() {
  const { locale, user, notify } = useAdmin();
  const t = dict[locale];
  const [requests, setRequests] = useState<ResetRequest[]>([]);
  const [filter, setFilter] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<ResetRequest | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setRequests(await apiFetch<ResetRequest[]>("/password-resets"));
    } catch (e) {
      notify(e instanceof Error ? e.message : "Failed to load", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (
    id: string,
    status: ResetRequest["status"]
  ) => {
    await apiFetch(`/password-resets/${id}`, {
      method: "PATCH",
      body: JSON.stringify({
        status,
        resolvedBy: user?.email || "admin",
      }),
    });
    notify(
      locale === "ar" ? "تم تحديث حالة الطلب" : "Request status updated"
    );
    load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await apiFetch(`/password-resets/${deleteTarget.id}`, {
      method: "DELETE",
    });
    notify(locale === "ar" ? "تم حذف الطلب" : "Request deleted");
    setDeleteTarget(null);
    load();
  };

  const filtered = requests.filter((r) =>
    filter === "ALL" ? true : r.status === filter
  );

  return (
    <div>
      <SectionHeader
        title={t.navPasswordResets}
        subtitle={
          locale === "ar"
            ? "متابعة العملاء الذين نسوا كلمة المرور وإدارة طلبات الاستعادة"
            : "View clients who forgot their password and mark requests resolved or dismissed."
        }
      />

      {/* Status Filter */}
      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { id: "ALL", en: "All", ar: "الكل" },
          { id: "PENDING", en: "Pending", ar: "قيد الانتظار" },
          { id: "RESOLVED", en: "Resolved", ar: "تم الحل" },
          { id: "DISMISSED", en: "Dismissed", ar: "مرفوض" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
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
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={KeyRound}
          title={
            locale === "ar"
              ? "لا توجد طلبات استعادة كلمة مرور"
              : "No Reset Password Requests"
          }
          description={
            locale === "ar"
              ? "عندما يطلب أي عميل استعادة كلمة المرور سيظهر هنا للمتابعة."
              : "When any client submits a forgot-password request, it will appear here."
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((req) => (
            <div
              key={req.id}
              className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-5 space-y-3 hover:border-[#2C3E2C] transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0B3D1C] text-[#D9FF00]">
                    <KeyRound className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white">
                      {req.fullName || req.email}
                    </h3>
                    <p className="flex items-center gap-1 text-xs text-[#94A394]" dir="ltr">
                      <Mail className="h-3 w-3" /> {req.email}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                    req.status === "RESOLVED"
                      ? "bg-[#0B3D1C] text-[#24D800]"
                      : req.status === "DISMISSED"
                        ? "bg-red-950 text-red-300"
                        : "bg-amber-950 text-amber-300"
                  }`}
                >
                  {req.status}
                </span>
              </div>

              {req.phone && (
                <p className="flex items-center gap-1.5 text-xs text-[#C2CEC2]" dir="ltr">
                  <Phone className="h-3.5 w-3.5 text-[#D9FF00]" /> {req.phone}
                </p>
              )}
              {req.note && (
                <p className="rounded-2xl bg-[#0B0F0B] p-3 text-xs text-[#94A394] border border-[#1F2B1F]">
                  {req.note}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1F2B1F] pt-3">
                <div className="flex gap-2">
                  {req.status !== "RESOLVED" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(req.id, "RESOLVED")}
                      className="inline-flex items-center gap-1 rounded-full bg-[#0B7A2F] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#0d8f37]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>
                        {locale === "ar" ? "تم الحل" : "Mark Resolved"}
                      </span>
                    </button>
                  )}
                  {req.status !== "DISMISSED" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(req.id, "DISMISSED")}
                      className="inline-flex items-center gap-1 rounded-full border border-[#243424] px-3 py-1.5 text-[11px] font-bold text-[#94A394] hover:text-white"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>{locale === "ar" ? "رفض" : "Dismiss"}</span>
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(req)}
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
        itemName={deleteTarget?.email}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
