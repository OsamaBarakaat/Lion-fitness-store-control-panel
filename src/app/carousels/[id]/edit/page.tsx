"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { CarouselForm, HeroSlidePayload } from "@/components/forms/CarouselForm";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";

export default function EditCarouselPage() {
  const { id } = useParams<{ id: string }>();
  const { locale } = useAdmin();
  const [slide, setSlide] = useState<HeroSlidePayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<HeroSlidePayload[]>("/hero-slides?includeHidden=true")
      .then((list) => setSlide(list.find((s) => s.id === id) || null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="text-xs text-[#94A394]">{dict[locale].loading}</p>;
  if (!slide) return <p className="text-xs text-red-400">{dict[locale].noItems}</p>;
  return <CarouselForm initial={slide} />;
}
