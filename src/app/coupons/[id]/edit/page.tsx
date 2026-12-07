"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { TicketPercent } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { CouponForm, CouponPayload } from "@/components/forms/CouponForm";
import { CenterLoader, EmptyState } from "@/components/ui/Controls";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";

export default function EditCouponPage() {
  const { id } = useParams<{ id: string }>();
  const { locale } = useAdmin();
  const [coupon, setCoupon] = useState<CouponPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<CouponPayload[]>("/coupons")
      .then((list) => setCoupon(list.find((c) => c.id === id) || null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <CenterLoader />;
  if (!coupon) return <EmptyState icon={TicketPercent} title={dict[locale].noItems} />;
  return <CouponForm initial={coupon} />;
}
