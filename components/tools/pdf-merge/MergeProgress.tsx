"use client";

import { useI18n } from "@/components/global/I18nProvider";
import type { MergeProgress } from "@/lib/pdf/merge";

function interpolate(template: string, vars: Record<string, string>): string {
  return Object.entries(vars).reduce(
    (acc, [key, value]) => acc.replace(`{${key}}`, value),
    template
  );
}

export default function MergeProgressBar({
  progress,
}: {
  progress: MergeProgress;
}) {
  const { dict } = useI18n();
  const t = dict.toolsPdfMerge;

  const pct = Math.round((progress.done / Math.max(1, progress.total)) * 100);

  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 dark:border-line dark:bg-ink-900">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="truncate font-medium text-slate-600 dark:text-mist/80">
          {interpolate(t.merging, {
            i: String(Math.min(progress.done + 1, progress.total)),
            n: String(progress.total),
          })}
        </span>
        <span className="shrink-0 font-semibold text-brand dark:text-brand-soft">
          {pct}%
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
        <div
          className="h-full rounded-full bg-brand transition-all duration-300 dark:bg-brand-soft"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="truncate text-[11px] text-slate-400 dark:text-mist/50">
        {progress.currentName}
      </p>
    </div>
  );
}
