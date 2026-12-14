import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useI18n } from "@/components/global/I18nProvider";
import type { RoadmapGroup } from "@/lib/roadmap";

export default function LevelCard({ group }: { group: RoadmapGroup }) {
  const { locale, dict } = useI18n();
  const { level, topics } = group;

  return (
    <Link
      href={`/roadmap/${level.level}`}
      className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 transition-all hover:border-brand/50 hover:shadow-md dark:border-line dark:bg-surface dark:hover:border-brand/50"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-sm font-bold tabular-nums text-brand-deep dark:bg-brand/15 dark:text-brand-soft">
        {String(level.level).padStart(2, "0")}
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-sm font-bold tracking-tight text-slate-900 transition-colors group-hover:text-brand-deep dark:text-white dark:group-hover:text-brand-soft sm:text-base">
          {level.title[locale]}
        </h2>
        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-mist">
          {level.description[locale]}
        </p>
      </div>
      {topics.length > 0 ? (
        <span className="hidden shrink-0 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-600 dark:bg-surface-2 dark:text-mist sm:inline-block">
          {dict.roadmap.topicsLabel.replace("{count}", String(topics.length))}
        </span>
      ) : (
        <span className="hidden shrink-0 text-[11px] font-medium text-slate-400 dark:text-mist/60 sm:inline-block">
          {dict.roadmap.comingSoon}
        </span>
      )}
      <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-brand dark:text-mist/40 dark:group-hover:text-brand-soft" />
    </Link>
  );
}
