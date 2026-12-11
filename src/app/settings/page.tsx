"use client";

import React, { useEffect, useState } from "react";
import {
  Save,
  Phone,
  Mail,
  MapPin,
  Truck,
  Globe,
  MessageCircle,
  Camera,
  Share2,
  Video,
  PlayCircle,
  Building2,
  Plus,
  Trash2,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";
import {
  CenterLoader,
  Field,
  SectionHeader,
  inputCls,
} from "@/components/ui/Controls";

interface ShippingZoneItem {
  id: string;
  name: { en: string; ar: string };
  eta: { en: string; ar: string };
  fee: number;
}

const DEFAULT_SHIPPING_ZONES: ShippingZoneItem[] = [
  {
    id: "pickup-hulk-gym",
    name: { en: "Pickup at Hulk Gym Branch", ar: "استلام من فرع هالك جيم" },
    eta: { en: "Same day", ar: "نفس اليوم" },
    fee: 0,
  },
  {
    id: "cairo-giza",
    name: { en: "Cairo & Giza (Sheikh Zayed / October)", ar: "القاهرة والجيزة (الشيخ زايد / أكتوبر)" },
    eta: { en: "Express (24-48 hours)", ar: "توصيل سريع (24-48 ساعة)" },
    fee: 70,
  },
  {
    id: "delta-canal",
    name: { en: "Delta & Canal", ar: "الدلتا والقناة" },
    eta: { en: "2-5 days", ar: "2-5 أيام" },
    fee: 80,
  },
  {
    id: "north-upper",
    name: { en: "North Upper Egypt", ar: "شمال الصعيد" },
    eta: { en: "3-5 days", ar: "3-5 أيام" },
    fee: 90,
  },
  {
    id: "upper-redsea",
    name: { en: "Upper Egypt & Red Sea", ar: "الصعيد والبحر الأحمر" },
    eta: { en: "3-5 days", ar: "3-5 أيام" },
    fee: 110,
  },
];

interface SiteSettings {
  storeNameEn: string;
  storeNameAr: string;
  slogan: string;
  phoneDisplay: string;
  phoneRaw: string;
  email: string;
  locationNameEn: string;
  locationNameAr: string;
  mapsUrl: string;
  whatsappUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  youtubeUrl?: string | null;
  freeShippingThreshold: number;
  shippingZones?: ShippingZoneItem[];
  metaTitleEn: string;
  metaTitleAr: string;
}

export default function SettingsPage() {
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const [form, setForm] = useState<SiteSettings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<SiteSettings>("/settings")
      .then((data) =>
        setForm({
          ...data,
          shippingZones:
            Array.isArray(data.shippingZones) && data.shippingZones.length > 0
              ? data.shippingZones
              : DEFAULT_SHIPPING_ZONES,
        })
      )
      .catch((e) => notify(e.message, "error"));
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      await apiFetch("/settings", {
        method: "PATCH",
        body: JSON.stringify({
          ...form,
          freeShippingThreshold: Number(form.freeShippingThreshold),
        }),
      });
      notify(
        locale === "ar"
          ? "تم حفظ بيانات التواصل والسوشيال ميديا بنجاح"
          : "Contact details & social media links saved"
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return <CenterLoader />;
  }

  return (
    <form onSubmit={save} className="space-y-6">
      <SectionHeader
        title={t.settingsTitle}
        subtitle={t.settingsSub}
        action={
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-[#D9FF00] px-6 py-2.5 text-xs font-black text-[#070A07] hover:bg-[#e7ff5e] transition disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? t.saving : t.saveSettings}</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Card 1: Store Identity & Contact Details */}
        <div className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-6 space-y-5">
          <div className="flex items-center gap-3 border-b border-[#1F2B1F] pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0B3D1C] text-[#D9FF00]">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white">
                {locale === "ar"
                  ? "هوية المتجر وبيانات التواصل"
                  : "Store Identity & Contact Details"}
              </h2>
              <p className="text-[11px] text-[#94A394]">
                {locale === "ar"
                  ? "الاسم، الشعار، الهاتف، البريد، والعنوان الرئيسي"
                  : "Store name, slogan, phone numbers, email & flagship address"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label={
                locale === "ar" ? "اسم المتجر (EN)" : "Store Name (English)"
              }
            >
              <input
                dir="ltr"
                value={form.storeNameEn}
                onChange={(e) =>
                  setForm({ ...form, storeNameEn: e.target.value })
                }
                className={inputCls}
              />
            </Field>
            <Field
              label={locale === "ar" ? "اسم المتجر (AR)" : "Store Name (Arabic)"}
            >
              <input
                dir="rtl"
                value={form.storeNameAr}
                onChange={(e) =>
                  setForm({ ...form, storeNameAr: e.target.value })
                }
                className={inputCls}
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={locale === "ar" ? "الشعار (Slogan)" : "Slogan"}>
              <input
                dir="ltr"
                value={form.slogan}
                onChange={(e) => setForm({ ...form, slogan: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field
              label={
                locale === "ar" ? "بريد الدعم الفني" : "Support Email"
              }
            >
              <div className="relative">
                <Mail className="absolute start-3 top-3 h-4 w-4 text-[#667766]" />
                <input
                  dir="ltr"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className={`${inputCls} ps-10`}
                />
              </div>
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field label={locale === "ar" ? "رقم الهاتف للعرض" : "Phone Display"}>
              <div className="relative">
                <Phone className="absolute start-3 top-3 h-4 w-4 text-[#667766]" />
                <input
                  dir="ltr"
                  value={form.phoneDisplay}
                  onChange={(e) =>
                    setForm({ ...form, phoneDisplay: e.target.value })
                  }
                  className={`${inputCls} ps-10`}
                />
              </div>
            </Field>
            <Field label={locale === "ar" ? "رقم الاتصال المباشر" : "Phone Raw"}>
              <input
                dir="ltr"
                value={form.phoneRaw}
                onChange={(e) =>
                  setForm({ ...form, phoneRaw: e.target.value })
                }
                className={inputCls}
              />
            </Field>
            <Field
              label={
                locale === "ar"
                  ? "حد الشحن المجاني (ج.م)"
                  : "Free Shipping (EGP)"
              }
            >
              <div className="relative">
                <Truck className="absolute start-3 top-3 h-4 w-4 text-[#667766]" />
                <input
                  dir="ltr"
                  type="number"
                  value={form.freeShippingThreshold}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      freeShippingThreshold: Number(e.target.value),
                    })
                  }
                  className={`${inputCls} ps-10`}
                />
              </div>
            </Field>
          </div>

          <Field
            label={
              locale === "ar"
                ? "العنوان الرئيسي (EN)"
                : "Main Location (English)"
            }
          >
            <input
              dir="ltr"
              value={form.locationNameEn}
              onChange={(e) =>
                setForm({ ...form, locationNameEn: e.target.value })
              }
              className={inputCls}
            />
          </Field>
          <Field
            label={
              locale === "ar" ? "العنوان الرئيسي (AR)" : "Main Location (Arabic)"
            }
          >
            <input
              dir="rtl"
              value={form.locationNameAr}
              onChange={(e) =>
                setForm({ ...form, locationNameAr: e.target.value })
              }
              className={inputCls}
            />
          </Field>

          <Field label={locale === "ar" ? "رابط خرائط جوجل" : "Google Maps URL"}>
            <div className="relative">
              <MapPin className="absolute start-3 top-3 h-4 w-4 text-[#667766]" />
              <input
                dir="ltr"
                value={form.mapsUrl}
                onChange={(e) => setForm({ ...form, mapsUrl: e.target.value })}
                className={`${inputCls} ps-10`}
              />
            </div>
          </Field>
        </div>

        {/* Card 2: Social Media Links */}
        <div className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-6 space-y-5 h-fit">
          <div className="flex items-center gap-3 border-b border-[#1F2B1F] pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0B3D1C] text-[#D9FF00]">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white">
                {locale === "ar" ? "روابط السوشيال ميديا" : "Social Media Links"}
              </h2>
              <p className="text-[11px] text-[#94A394]">
                {locale === "ar"
                  ? "تظهر هذه الروابط في الهيدر والفوتر وصفحة تواصل معنا"
                  : "Displayed in the storefront header, footer, and contact page"}
              </p>
            </div>
          </div>

          <Field label="WhatsApp URL">
            <div className="relative">
              <MessageCircle className="absolute start-3 top-3 h-4 w-4 text-[#25D366]" />
              <input
                dir="ltr"
                value={form.whatsappUrl}
                onChange={(e) =>
                  setForm({ ...form, whatsappUrl: e.target.value })
                }
                placeholder="https://wa.me/201080535726"
                className={`${inputCls} ps-10`}
              />
            </div>
          </Field>

          <Field label="Instagram URL">
            <div className="relative">
              <Camera className="absolute start-3 top-3 h-4 w-4 text-[#E1306C]" />
              <input
                dir="ltr"
                value={form.instagramUrl}
                onChange={(e) =>
                  setForm({ ...form, instagramUrl: e.target.value })
                }
                placeholder="https://www.instagram.com/lion.fitness.store/"
                className={`${inputCls} ps-10`}
              />
            </div>
          </Field>

          <Field label="Facebook URL">
            <div className="relative">
              <Share2 className="absolute start-3 top-3 h-4 w-4 text-[#1877F2]" />
              <input
                dir="ltr"
                value={form.facebookUrl}
                onChange={(e) =>
                  setForm({ ...form, facebookUrl: e.target.value })
                }
                placeholder="https://facebook.com/..."
                className={`${inputCls} ps-10`}
              />
            </div>
          </Field>

          <Field label="TikTok URL">
            <div className="relative">
              <Video className="absolute start-3 top-3 h-4 w-4 text-[#D9FF00]" />
              <input
                dir="ltr"
                value={form.tiktokUrl}
                onChange={(e) =>
                  setForm({ ...form, tiktokUrl: e.target.value })
                }
                placeholder="https://tiktok.com/..."
                className={`${inputCls} ps-10`}
              />
            </div>
          </Field>

          <Field
            label={
              locale === "ar"
                ? "رابط يوتيوب (اختياري)"
                : "YouTube URL (optional)"
            }
          >
            <div className="relative">
              <PlayCircle className="absolute start-3 top-3 h-4 w-4 text-red-500" />
              <input
                dir="ltr"
                value={form.youtubeUrl || ""}
                onChange={(e) =>
                  setForm({ ...form, youtubeUrl: e.target.value })
                }
                placeholder="https://youtube.com/..."
                className={`${inputCls} ps-10`}
              />
            </div>
          </Field>
        </div>
      </div>

      {/* Card 3: Shipping Zones & Rates */}
      <div className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1F2B1F] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0B3D1C] text-[#D9FF00]">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white">
                {locale === "ar"
                  ? "مواعيد وأسعار الشحن"
                  : "Shipping Zones & Rates"}
              </h2>
              <p className="text-[11px] text-[#94A394]">
                {locale === "ar"
                  ? "تحكم في المناطق، مدة التوصيل، وسعر الشحن (0 = مجاني)"
                  : "Manage delivery zones, estimated times, and fees (0 = Free)"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const nextZone: ShippingZoneItem = {
                id: `zone-${Date.now()}`,
                name: { en: "New Zone", ar: "منطقة جديدة" },
                eta: { en: "2-3 days", ar: "2-3 أيام" },
                fee: 80,
              };
              setForm({
                ...form,
                shippingZones: [...(form.shippingZones || []), nextZone],
              });
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D9FF00]/50 bg-[#0B3D1C]/50 px-4 py-2 text-xs font-extrabold text-[#D9FF00] transition hover:bg-[#D9FF00] hover:text-[#070A07]"
          >
            <Plus className="h-4 w-4" />
            <span>{locale === "ar" ? "إضافة منطقة" : "Add Zone"}</span>
          </button>
        </div>

        <div className="space-y-3">
          {(form.shippingZones || []).map((zone, idx) => {
            const updateZone = (patch: Partial<ShippingZoneItem>) => {
              const next = [...(form.shippingZones || [])];
              next[idx] = { ...next[idx], ...patch };
              setForm({ ...form, shippingZones: next });
            };
            return (
              <div
                key={zone.id}
                className="grid grid-cols-1 gap-3 rounded-2xl border border-[#1F2B1F] bg-[#0B100B] p-4 md:grid-cols-12 md:items-end"
              >
                <div className="md:col-span-3">
                  <label className="mb-1 block text-[11px] font-bold text-[#94A394]">
                    {locale === "ar" ? "الاسم (عربي)" : "Name (Arabic)"}
                  </label>
                  <input
                    value={zone.name.ar}
                    onChange={(e) =>
                      updateZone({ name: { ...zone.name, ar: e.target.value } })
                    }
                    className={inputCls}
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="mb-1 block text-[11px] font-bold text-[#94A394]">
                    {locale === "ar" ? "الاسم (إنجليزي)" : "Name (English)"}
                  </label>
                  <input
                    dir="ltr"
                    value={zone.name.en}
                    onChange={(e) =>
                      updateZone({ name: { ...zone.name, en: e.target.value } })
                    }
                    className={inputCls}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="mb-1 block text-[11px] font-bold text-[#94A394]">
                    {locale === "ar" ? "المدة (عربي)" : "ETA (Arabic)"}
                  </label>
                  <input
                    value={zone.eta.ar}
                    onChange={(e) =>
                      updateZone({ eta: { ...zone.eta, ar: e.target.value } })
                    }
                    className={inputCls}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="mb-1 block text-[11px] font-bold text-[#94A394]">
                    {locale === "ar" ? "المدة (إنجليزي)" : "ETA (English)"}
                  </label>
                  <input
                    dir="ltr"
                    value={zone.eta.en}
                    onChange={(e) =>
                      updateZone({ eta: { ...zone.eta, en: e.target.value } })
                    }
                    className={inputCls}
                  />
                </div>
                <div className="md:col-span-1">
                  <label className="mb-1 block text-[11px] font-bold text-[#94A394]">
                    {locale === "ar" ? "السعر" : "Fee"}
                  </label>
                  <input
                    type="number"
                    min={0}
                    dir="ltr"
                    value={zone.fee}
                    onChange={(e) =>
                      updateZone({ fee: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className={inputCls}
                  />
                </div>
                <div className="flex justify-end md:col-span-1">
                  <button
                    type="button"
                    onClick={() => {
                      const next = (form.shippingZones || []).filter(
                        (_, i) => i !== idx
                      );
                      setForm({ ...form, shippingZones: next });
                    }}
                    aria-label="Delete zone"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-500/30 bg-red-950/30 text-red-400 transition hover:bg-red-500 hover:text-white"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </form>
  );
}
