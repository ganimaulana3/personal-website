"use client";

import { AlertTriangle, Download, RotateCcw } from "lucide-react";
import { useI18n } from "@/components/global/I18nProvider";
import { formatBytes } from "@/lib/pdf/compress";

interface Props {
  fileName: string;
  originalSize: number;
  compressedSize: number;
  onDownload: () => void;
  onReset: () => void;
}

export default function CompressResult({
  fileName,
  originalSize,
  compressedSize,
  onDownload,
  onReset,
}: Props) {
  const { dict } = useI18n();
  const t = dict.toolsPdfCompress;

  const isLarger = compressedSize >= originalSize;
  const savedPct =
    originalSize > 0
      ? Math.max(0, Math.round(((originalSize - compressedSize) / originalSize) * 100))
      : 0;

  const sizeComparison = t.result
    .replace("{before}", formatBytes(originalSize))
    .replace("{after}", formatBytes(compressedSize));

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-line dark:bg-ink-950/40">
        <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          {sizeComparison}
        </span>
        {isLarger ? (
          <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700 dark:bg-red-500/15 dark:text-red-300">
            {t.largerBadge}
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            {t.saved.replace("{pct}", String(savedPct))}
          </span>
        )}
      </div>

      {isLarger && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{t.largerWarning}</span>
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={onDownload}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark dark:bg-brand-soft dark:text-ink-900 dark:hover:bg-white"
        >
          <Download className="h-4 w-4" />
          {t.download.replace("{name}", fileName)}
        </button>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-line dark:text-mist dark:hover:bg-white/5"
        >
          <RotateCcw className="h-4 w-4" />
          {t.reset}
        </button>
      </div>
    </div>
  );
}
