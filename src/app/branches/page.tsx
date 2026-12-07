"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, MapPin } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import { ConfirmDialog, SectionHeader } from "@/components/ui/Controls";
import { BranchPayload } from "@/components/forms/BranchForm";

export default function BranchesPage() {
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const [branches, setBranches] = useState<BranchPayload[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<BranchPayload | null>(null);

  const load = async () => {
    setBranches(await apiFetch<BranchPayload[]>("/branches?includeHidden=true"));
  };

  useEffect(() => {
    load().catch((e) => notify(e.message, "error"));
  }, []);

  const confirmDelete = async () => {
    if (!deleteTarget?.id) return;
    await apiFetch(`/branches/${deleteTarget.id}`, { method: "DELETE" });
    notify(locale === "ar" ? "تم حذف الفرع" : "Branch deleted");
    setDeleteTarget(null);
    load();
  };

  return (
    <div>
      <SectionHeader
        title={t.branchesTitle}
        subtitle={t.branchesSub}
        action={
          <Link
            href="/branches/new"
            className="inline-flex items-center gap-2 rounded-full bg-[#D9FF00] px-5 py-2.5 text-xs font-black text-[#070A07]"
          >
            <Plus className="h-4 w-4" />
            <span>{t.addBranch}</span>
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {branches.map((b) => (
          <div
            key={b.id}
            className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-5 space-y-2.5 hover:border-[#2C3E2C] transition"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B3D1C] text-[#D9FF00]">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">
                    {locale === "ar" ? b.nameAr : b.nameEn}
                  </h3>
                  <p className="text-xs text-[#94A394]">
                    {locale === "ar" ? b.cityAr : b.cityEn}
                  </p>
                </div>
              </div>
              <div className="flex gap-1">
                <Link
                  href={`/branches/${b.id}/edit`}
                  className="rounded-xl p-2 text-[#94A394] hover:bg-white/10 hover:text-white"
                >
                  <Pencil className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(b)}
                  className="rounded-xl p-2 text-[#94A394] hover:bg-red-500/10 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="text-xs text-[#C2CEC2]">
              {locale === "ar" ? b.addressAr : b.addressEn}
            </p>
            <p className="text-xs text-[#94A394]">
              📞 {b.phone} • 🕒 {locale === "ar" ? b.hoursAr : b.hoursEn}
            </p>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        itemName={
          deleteTarget
            ? locale === "ar"
              ? deleteTarget.nameAr
              : deleteTarget.nameEn
            : undefined
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
