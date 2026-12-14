import { useI18n } from "@/components/global/I18nProvider";
import type { RoadmapGroup } from "@/lib/roadmap";
import TopicRow from "./TopicRow";

export default function LevelSection({
  group,
}: {
  group: RoadmapGroup;
}) {
  const { locale, dict } = useI18n();
  const r = dict.roadmap;
  const { level, topics } = group;
  const title = level.title[locale];
  const description = level.description[locale];

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-line dark:bg-surface">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-line/60">
        <div className="flex min-w-0 items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-sm font-bold tabular-nums text-brand-deep dark:bg-brand/15 dark:text-brand-soft">
            {String(level.level).padStart(2, "0")}
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white sm:text-lg">
              {title}
            </h2>
            {description && (
              <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-mist sm:text-sm">
                {description}
              </p>
            )}
          </div>
        </div>
        {topics.length > 0 && (
          <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-600 dark:bg-surface-2 dark:text-mist">
            {r.topicsLabel.replace("{count}", String(topics.length))}
          </span>
        )}
      </header>

      {topics.length > 0 ? (
        <ul className="divide-y divide-slate-100 dark:divide-line/60">
          {topics.map((topic, index) => (
            <TopicRow key={topic.id} topic={topic} index={index} />
          ))}
        </ul>
      ) : (
        <p className="px-5 py-6 text-sm text-slate-400 dark:text-mist/60">
          {r.comingSoon}
        </p>
      )}
    </section>
  );
}
