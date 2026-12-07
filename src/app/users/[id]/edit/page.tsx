"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Users as UsersIcon } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { UserForm, UserPayload } from "@/components/forms/UserForm";
import { CenterLoader, EmptyState } from "@/components/ui/Controls";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";

export default function EditUserPage() {
  const { id } = useParams<{ id: string }>();
  const { locale } = useAdmin();
  const [user, setUser] = useState<UserPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<UserPayload[]>("/users")
      .then((list) => setUser(list.find((u) => u.id === id) || null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <CenterLoader />;
  if (!user) return <EmptyState icon={UsersIcon} title={dict[locale].noItems} />;
  return <UserForm initial={user} />;
}
