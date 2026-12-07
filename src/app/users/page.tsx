"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, Users as UsersIcon, Shield } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import {
  CardSkeletonGrid,
  ConfirmDialog,
  EmptyState,
  SectionHeader,
} from "@/components/ui/Controls";
import { UserPayload } from "@/components/forms/UserForm";

export default function UsersPage() {
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const [users, setUsers] = useState<UserPayload[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<UserPayload | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setUsers(await apiFetch<UserPayload[]>("/users"));
    } catch (e) {
      notify(e instanceof Error ? e.message : "Failed to load users", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const confirmDelete = async () => {
    if (!deleteTarget?.id) return;
    await apiFetch(`/users/${deleteTarget.id}`, { method: "DELETE" });
    notify(locale === "ar" ? "تم حذف المستخدم" : "User deleted");
    setDeleteTarget(null);
    load();
  };

  return (
    <div>
      <SectionHeader
        title={
          locale === "ar" ? "المستخدمين والصلاحيات" : "Users & Permissions"
        }
        subtitle={
          locale === "ar"
            ? "إدارة حسابات العملاء، المديرين، وتعيين الأدوار والصلاحيات"
            : "Add admins & customers, assign roles, and manage account status."
        }
        action={
          <Link
            href="/users/new"
            className="inline-flex items-center gap-2 rounded-full bg-[#D9FF00] px-5 py-2.5 text-xs font-black text-[#070A07]"
          >
            <Plus className="h-4 w-4" />
            <span>{locale === "ar" ? "إضافة مستخدم" : "Add User"}</span>
          </Link>
        }
      />

      {loading ? (
        <CardSkeletonGrid count={6} />
      ) : users.length === 0 ? (
        <EmptyState
          icon={UsersIcon}
          title={locale === "ar" ? "لا يوجد مستخدمون" : "No Users Found"}
          description={
            locale === "ar"
              ? "أضف أول مستخدم أو مدير عام للبدء."
              : "Add your first admin or customer account to get started."
          }
          action={
            <Link
              href="/users/new"
              className="inline-flex items-center gap-2 rounded-full bg-[#D9FF00] px-5 py-2 text-xs font-black text-[#070A07]"
            >
              <Plus className="h-4 w-4" />
              <span>{locale === "ar" ? "إضافة مستخدم" : "Add User"}</span>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {users.map((u) => (
            <div
              key={u.id}
              className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-5 space-y-4 hover:border-[#D9FF00]/40 transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0B3D1C] text-[#D9FF00] font-black uppercase">
                    {(u.fullName || u.email)[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-black text-white">
                      {u.fullName || "User"}
                    </p>
                    <p className="truncate text-[11px] text-[#94A394]" dir="ltr">
                      {u.email}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Link
                    href={`/users/${u.id}/edit`}
                    className="rounded-xl p-2 text-[#94A394] hover:bg-white/10 hover:text-white"
                  >
                    <Pencil className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(u)}
                    className="rounded-xl p-2 text-[#94A394] hover:bg-red-500/10 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1F2B1F] pt-3 text-[11px]">
                <div className="flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5 text-[#D9FF00]" />
                  <span className="font-black text-[#D9FF00]">{u.role}</span>
                  {u.customRole && (
                    <span className="rounded-full bg-[#161E16] px-2 py-0.5 text-[10px] text-[#E5EAE5]">
                      {locale === "ar" ? u.customRole.nameAr : u.customRole.nameEn}
                    </span>
                  )}
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    u.isActive
                      ? "bg-[#0B3D1C] text-[#24D800]"
                      : "bg-red-950 text-red-300"
                  }`}
                >
                  {u.isActive ? t.active : t.inactive}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        itemName={deleteTarget?.fullName || deleteTarget?.email}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
