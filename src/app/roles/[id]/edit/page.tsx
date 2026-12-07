"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { RoleForm, RolePayload } from "@/components/forms/RoleForm";
import { CenterLoader, EmptyState } from "@/components/ui/Controls";
import { ShieldCheck } from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";

export default function EditRolePage() {
  const { id } = useParams<{ id: string }>();
  const { locale } = useAdmin();
  const [role, setRole] = useState<RolePayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<RolePayload[]>("/roles")
      .then((list) => setRole(list.find((r) => r.id === id) || null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <CenterLoader />;
  if (!role) return <EmptyState icon={ShieldCheck} title={dict[locale].noItems} />;
  return <RoleForm initial={role} />;
}
