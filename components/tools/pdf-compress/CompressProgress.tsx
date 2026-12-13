"use client";

import { useI18n } from "@/components/global/I18nProvider";
import type { CompressProgress } from "@/lib/pdf/compress";

export default function CompressProgressBar({
  progress,
}: {
  progress: CompressProgress;
}) {
  const { dict } = useI18n();
  const t = dict.toolsPdfCompress;

  const pct = Math.round((progress.done / Math.max(1, progress.total)) * 100);
  const currentPage = String(Math.min(progress.done + 1, progress.total));
  const label = t.compressing
    .replace("{i}", currentPage)
    .replace("{n}", String(progress.total));

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-line dark:bg-ink-950/40">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="truncate font-medium text-slate-600 dark:text-mist/80">
          {label}
        </span>
        <span className="shrink-0 font-semibold text-brand dark:text-brand-soft">
          {pct}%
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
        <div
          className="h-full rounded-full bg-brand transition-all duration-200 dark:bg-brand-soft"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
