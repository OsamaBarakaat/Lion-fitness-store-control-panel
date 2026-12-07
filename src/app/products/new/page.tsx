"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ProductForm, ProductPayload } from "@/components/forms/ProductForm";

function NewProductInner() {
  const sp = useSearchParams();
  const v = sp.get("vertical");
  const defaultVertical: ProductPayload["vertical"] =
    v === "healthy_meals" || v === "equipment" ? v : "supplements";
  return <ProductForm defaultVertical={defaultVertical} />;
}

export default function NewProductPage() {
  return (
    <Suspense fallback={<div className="text-xs text-[#94A394]">Loading...</div>}>
      <NewProductInner />
    </Suspense>
  );
}
