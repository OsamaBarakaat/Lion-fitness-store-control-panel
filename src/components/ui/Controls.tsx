"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Upload,
  X,
} from "lucide-react";
import { uploadMediaFile } from "@/lib/api";
import { useAdmin } from "@/context/AdminContext";
import { dict } from "@/lib/i18n";

export function CleanImage({
  src,
  alt,
  className = "",
  fallback = "/images/logo.jpg",
}: {
  src?: string | null;
  alt: string;
  className?: string;
  fallback?: string;
}) {
  const [imgSrc, setImgSrc] = useState(src || fallback);
  useEffect(() => {
    setImgSrc(src || fallback);
  }, [src, fallback]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      onError={() => {
        if (imgSrc !== fallback) setImgSrc(fallback);
      }}
      className={className}
    />
  );
}

export function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-xs text-[#94A394]">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <label className="flex items-center justify-between gap-4 rounded-2xl border border-[#1F2B1F] bg-[#111611] p-4 cursor-pointer hover:border-[#2C3E2C] transition-all duration-200">
      <div>
        <p className="text-sm font-bold text-white">{label}</p>
        {description && (
          <p className="mt-0.5 text-xs text-[#94A394]">{description}</p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 ${
          checked ? "bg-[#0B7A2F]" : "bg-[#1F2B1F]"
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full transition-transform duration-200 ${
            checked
              ? "translate-x-6 rtl:-translate-x-6 bg-[#D9FF00]"
              : "translate-x-1 rtl:-translate-x-1 bg-[#94A394]"
          }`}
        />
      </button>
    </label>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  itemName,
  loading = false,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title?: string;
  description?: string;
  itemName?: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const { locale } = useAdmin();
  const t = dict[locale];

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-xs"
        onClick={onCancel}
      />
      <div className="relative z-10 w-full max-w-md rounded-3xl border border-red-500/30 bg-[#0B0F0B] p-6 shadow-2xl">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-500/15 text-red-400 border border-red-500/30">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h3 className="text-base font-black text-white">
              {title || t.confirmDeleteTitle}
            </h3>
            {itemName && (
              <p className="mt-1 text-xs font-bold text-[#D9FF00]">
                {itemName}
              </p>
            )}
            <p className="mt-2 text-xs leading-relaxed text-[#94A394]">
              {description || t.confirmDeleteDesc}
            </p>
          </div>
        </div>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="rounded-full border border-[#243424] bg-[#111611] px-5 py-2 text-xs font-bold text-[#E5EAE5] hover:bg-[#161E16] transition"
          >
            {t.cancel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="rounded-full bg-red-600 px-5 py-2 text-xs font-black text-white hover:bg-red-500 transition disabled:opacity-50"
          >
            {loading ? "..." : t.confirmDeleteBtn}
          </button>
        </div>
      </div>
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[#1F2B1F] bg-[#0B0F0B] p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between border-b border-[#1F2B1F] pb-3">
          <h2 className="text-lg font-black text-white">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[#94A394] hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-bold text-[#C2CEC2]">
        {label}
      </label>
      {children}
    </div>
  );
}

export const inputCls =
  "w-full rounded-xl border border-[#243424] bg-[#111611] px-3.5 py-2.5 text-sm text-white placeholder:text-[#667766] focus:border-[#D9FF00] focus:outline-none transition-colors";

export function ImageUrlInput({
  label,
  value,
  onChange,
  placeholder = "/images/...",
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
}) {
  const { locale, notify } = useAdmin();
  const t = dict[locale];
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPendingFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    e.target.value = "";
  };

  const handleConfirmUpload = async () => {
    if (!pendingFile) return;
    setUploading(true);
    try {
      const res = await uploadMediaFile(pendingFile);
      onChange(res.url);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPendingFile(null);
      setPreviewUrl(null);
      notify(
        locale === "ar"
          ? "تم رفع الصورة بنجاح"
          : "Image uploaded to Supabase Storage"
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : "Upload failed", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleClearPreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPendingFile(null);
    setPreviewUrl(null);
  };

  return (
    <Field label={label}>
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            dir="ltr"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className={inputCls}
          />
          <label className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#243424] bg-[#161E16] px-4 py-2.5 text-xs font-bold text-[#D9FF00] hover:border-[#D9FF00] cursor-pointer transition">
            <ImageIcon className="h-4 w-4" />
            <span>{t.selectImage}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleSelectFile}
              className="hidden"
            />
          </label>
        </div>

        {/* Preview BEFORE Upload */}
        {previewUrl && pendingFile && (
          <div className="rounded-2xl border border-[#D9FF00]/40 bg-[#161E16] p-3 flex flex-col sm:flex-row items-center gap-4">
            <img
              src={previewUrl}
              alt="Preview before upload"
              className="h-20 w-20 rounded-xl object-cover border border-[#243424] bg-[#070A07]"
            />
            <div className="flex-1 min-w-0 text-center sm:text-start">
              <p className="text-xs font-black text-[#D9FF00]">
                {t.imagePreviewTitle}
              </p>
              <p className="truncate text-xs text-white mt-0.5">
                {pendingFile.name}
              </p>
              <p className="text-[11px] text-[#94A394]">
                {(pendingFile.size / 1024).toFixed(1)} KB
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClearPreview}
                disabled={uploading}
                className="rounded-full border border-[#243424] px-3 py-1.5 text-xs font-bold text-[#94A394] hover:text-white"
              >
                {t.clearSelection}
              </button>
              <button
                type="button"
                onClick={handleConfirmUpload}
                disabled={uploading}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#D9FF00] px-4 py-1.5 text-xs font-black text-[#070A07] hover:bg-[#e7ff5e] disabled:opacity-60"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? t.uploading : t.uploadToCloud}</span>
              </button>
            </div>
          </div>
        )}

        {/* Current saved image preview */}
        {!previewUrl && value && (
          <div className="flex items-center gap-3 rounded-xl border border-[#1F2B1F] bg-[#0B0F0B] p-2">
            <CleanImage
              src={value}
              alt="Current image"
              className="h-12 w-12 rounded-lg object-cover bg-[#111611] border border-[#1F2B1F]"
            />
            <span dir="ltr" className="truncate text-[11px] text-[#94A394]">{value}</span>
          </div>
        )}
      </div>
    </Field>
  );
}

export function Pagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (next: number) => void;
}) {
  const { locale } = useAdmin();
  const t = dict[locale];
  if (totalItems === 0) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);

  return (
    <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-[#1F2B1F] bg-[#111611] px-4 py-3 text-xs">
      <p className="text-[#94A394]">
        {t.showing} <span className="font-bold text-white">{start}–{end}</span>{" "}
        {t.of} <span className="font-bold text-white">{totalItems}</span>
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1 rounded-xl border border-[#243424] bg-[#0B0F0B] px-3 py-1.5 font-bold text-[#E5EAE5] hover:border-[#D9FF00] disabled:opacity-40 transition"
        >
          <ChevronLeft className="h-3.5 w-3.5 rtl:rotate-180" />
          <span>{t.prevPage}</span>
        </button>

        <div className="flex items-center gap-1">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              className={`h-8 w-8 rounded-xl text-xs font-black transition ${
                p === page
                  ? "bg-[#D9FF00] text-[#070A07]"
                  : "border border-[#243424] bg-[#0B0F0B] text-[#94A394] hover:text-white"
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1 rounded-xl border border-[#243424] bg-[#0B0F0B] px-3 py-1.5 font-bold text-[#E5EAE5] hover:border-[#D9FF00] disabled:opacity-40 transition"
        >
          <span>{t.nextPage}</span>
          <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
}

export function CenterLoader({ label }: { label?: string }) {
  const { locale } = useAdmin();
  return (
    <div className="min-h-[55vh] flex flex-col items-center justify-center gap-5 py-12">
      <div className="relative flex h-20 w-20 items-center justify-center">
        <div className="absolute inset-0 rounded-full border-4 border-[#1F2B1F]" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#D9FF00] border-r-[#0B7A2F] animate-spin" />
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#111611] border border-[#D9FF00]/40 shadow-[0_0_25px_rgba(217,255,0,0.2)] animate-pulse">
          <img
            src="/images/logo.jpg"
            alt="Lion Fitness"
            className="h-8 w-8 rounded-lg object-cover"
          />
        </div>
      </div>
      <div className="text-center space-y-1">
        <p className="text-sm font-black tracking-wide text-white">
          {label || (locale === "ar" ? "جاري التحميل..." : "Loading...")}
        </p>
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#D9FF00]/80">
          LION FITNESS STORE
        </p>
      </div>
    </div>
  );
}

export function CardSkeletonGrid({
  count = 6,
  cols = "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
}: {
  count?: number;
  cols?: string;
}) {
  return (
    <div className={`grid gap-4 ${cols}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-3xl border border-[#1F2B1F] bg-[#111611] p-5 space-y-4 animate-pulse"
        >
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-[#161E16]" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-2/3 rounded-full bg-[#161E16]" />
              <div className="h-2.5 w-1/2 rounded-full bg-[#161E16]" />
            </div>
          </div>
          <div className="h-20 rounded-2xl bg-[#0B0F0B]" />
          <div className="flex justify-between pt-2">
            <div className="h-6 w-20 rounded-full bg-[#161E16]" />
            <div className="h-6 w-16 rounded-full bg-[#161E16]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="min-h-[42vh] flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#243424] bg-[#0B0F0B]/70 px-6 py-14 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl border border-[#D9FF00]/30 bg-[#111611] text-[#D9FF00] shadow-[0_0_30px_rgba(217,255,0,0.12)]">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="text-base font-black text-white">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#94A394]">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
