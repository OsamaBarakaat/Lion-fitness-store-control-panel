"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { BrandForm, BrandPayload } from "@/components/forms/BrandForm";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";

export default function EditBrandPage() {
  const { id } = useParams<{ id: string }>();
  const { locale } = useAdmin();
  const [brand, setBrand] = useState<BrandPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<BrandPayload[]>("/brands?includeHidden=true")
      .then((list) => setBrand(list.find((b) => b.id === id) || null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="text-xs text-[#94A394]">{dict[locale].loading}</p>;
  if (!brand) return <p className="text-xs text-red-400">{dict[locale].noItems}</p>;
  return <BrandForm initial={brand} />;
}
