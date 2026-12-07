"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { OfferForm, OfferPayload } from "@/components/forms/OfferForm";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";

export default function EditOfferPage() {
  const { id } = useParams<{ id: string }>();
  const { locale } = useAdmin();
  const [offer, setOffer] = useState<OfferPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<OfferPayload[]>("/offers?includeHidden=true")
      .then((list) => setOffer(list.find((o) => o.id === id) || null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="text-xs text-[#94A394]">{dict[locale].loading}</p>;
  if (!offer) return <p className="text-xs text-red-400">{dict[locale].noItems}</p>;
  return <OfferForm initial={offer} />;
}
