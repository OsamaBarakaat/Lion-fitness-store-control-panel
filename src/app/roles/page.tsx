"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, ShieldCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import {
  CenterLoader,
  ConfirmDialog,
  EmptyState,
  SectionHeader,
} from "@/components/ui/Controls";
import { RolePayload } from "@/components/forms/RoleForm";

export default function RolesPage() {
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const [roles, setRoles] = useState<RolePayload[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<RolePayload | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setRoles(await apiFetch<RolePayload[]>("/roles"));
    } catch (e) {
      notify(e instanceof Error ? e.message : "Failed to load roles", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const confirmDelete = async () => {
    if (!deleteTarget?.id) return;
    try {
      await apiFetch(`/roles/${deleteTarget.id}`, { method: "DELETE" });
      notify(locale === "ar" ? "تم حذف الدور" : "Role deleted");
      setDeleteTarget(null);
      load();
    } catch (e) {
      notify(e instanceof Error ? e.message : "Delete failed", "error");
      setDeleteTarget(null);
    }
  };

  return (
    <div>
      <SectionHeader
        title={t.navRoles}
        subtitle={
          locale === "ar"
            ? "إنشاء الأدوار وتحديد صلاحيات كل دور (للمدير العام فقط)"
            : "Create custom roles and assign granular permissions (Super Admin)."
        }
        action={
          <Link
            href="/roles/new"
            className="inline-flex items-center gap-2 rounded-full bg-[#D9FF00] px-5 py-2.5 text-xs font-black text-[#070A07]"
          >
            <Plus className="h-4 w-4" />
            <span>{locale === "ar" ? "إضافة دور" : "Add Role"}</span>
          </Link>
        }
      />

      {loading ? (
        <CenterLoader />
      ) : roles.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title={locale === "ar" ? "لا توجد أدوار بعد" : "No Roles Found"}
          description={
            locale === "ar"
              ? "ابدأ بإنشاء أدوار مخصصة وتحديد صلاحيات الفريق."
              : "Create custom roles and assign permissions for your team."
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {roles.map((r) => (
            <div
              key={r.id}
              className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-5 space-y-3 hover:border-[#D9FF00]/40 transition"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0B3D1C] text-[#D9FF00]">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white">
                      {locale === "ar" ? r.nameAr : r.nameEn}
                    </h3>
                    <p className="text-[11px] text-[#94A394]">
                      {r.permissions.length}{" "}
                      {locale === "ar" ? "صلاحية" : "permissions"} •{" "}
                      {r._count?.users ?? 0}{" "}
                      {locale === "ar" ? "مستخدم" : "users"}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Link
                    href={`/roles/${r.id}/edit`}
                    className="rounded-xl p-2 text-[#94A394] hover:bg-white/10 hover:text-white"
                  >
                    <Pencil className="h-4 w-4" />
                  </Link>
                  {!r.isSystem && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(r)}
                      className="rounded-xl p-2 text-[#94A394] hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
              <p className="text-xs text-[#94A394]">
                {locale === "ar" ? r.descriptionAr : r.descriptionEn}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {r.permissions.slice(0, 6).map((p) => (
                  <span
                    key={p}
                    className="rounded-full border border-[#243424] bg-[#0B0F0B] px-2.5 py-0.5 text-[10px] font-bold text-[#D9FF00]"
                  >
                    {p}
                  </span>
                ))}
                {r.permissions.length > 6 && (
                  <span className="rounded-full bg-[#161E16] px-2.5 py-0.5 text-[10px] font-bold text-[#94A394]">
                    +{r.permissions.length - 6}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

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
