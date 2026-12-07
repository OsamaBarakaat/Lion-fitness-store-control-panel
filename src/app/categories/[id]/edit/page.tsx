"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { CategoryForm, CategoryPayload } from "@/components/forms/CategoryForm";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";

export default function EditCategoryPage() {
  const { id } = useParams<{ id: string }>();
  const { locale } = useAdmin();
  const [cat, setCat] = useState<CategoryPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<CategoryPayload[]>("/categories?includeHidden=true")
      .then((list) => setCat(list.find((c) => c.id === id) || null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="text-xs text-[#94A394]">{dict[locale].loading}</p>;
  if (!cat) return <p className="text-xs text-red-400">{dict[locale].noItems}</p>;
  return <CategoryForm initial={cat} />;
}
