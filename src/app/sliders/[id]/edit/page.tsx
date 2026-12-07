"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { SliderForm, SliderPayload } from "@/components/forms/SliderForm";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";

export default function EditSliderPage() {
  const { id } = useParams<{ id: string }>();
  const { locale } = useAdmin();
  const [slider, setSlider] = useState<SliderPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<SliderPayload[]>("/sliders?includeHidden=true")
      .then((list) => setSlider(list.find((s) => s.id === id) || null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="text-xs text-[#94A394]">{dict[locale].loading}</p>;
  if (!slider) return <p className="text-xs text-red-400">{dict[locale].noItems}</p>;
  return <SliderForm initial={slider} />;
}
