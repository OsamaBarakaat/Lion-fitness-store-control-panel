"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { BranchForm, BranchPayload } from "@/components/forms/BranchForm";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";

export default function EditBranchPage() {
  const { id } = useParams<{ id: string }>();
  const { locale } = useAdmin();
  const [branch, setBranch] = useState<BranchPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<BranchPayload[]>("/branches?includeHidden=true")
      .then((list) => setBranch(list.find((b) => b.id === id) || null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="text-xs text-[#94A394]">{dict[locale].loading}</p>;
  if (!branch) return <p className="text-xs text-red-400">{dict[locale].noItems}</p>;
  return <BranchForm initial={branch} />;
}
