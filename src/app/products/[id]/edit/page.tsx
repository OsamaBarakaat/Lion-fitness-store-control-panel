"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { ProductForm, ProductPayload } from "@/components/forms/ProductForm";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const [product, setProduct] = useState<ProductPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<ProductPayload>(`/products/${id}`)
      .then(setProduct)
      .catch((e) => notify(e.message, "error"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <p className="text-xs text-[#94A394]">{t.loading}</p>;
  }
  if (!product) {
    return <p className="text-xs text-red-400">{t.noItems}</p>;
  }

  return <ProductForm initialProduct={product} />;
}
