import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { useI18n } from "@/components/global/I18nProvider";
import { resolveArticleLocale, type ArticleSummary } from "@/lib/articles";

export default function TopicRow({
  topic,
  index,
}: {
  topic: ArticleSummary;
  index: number;
}) {
  const { locale, dict } = useI18n();
  const resolved = resolveArticleLocale(topic, locale);

  return (
    <li>
      <Link
        href={`/articles/${topic.slug}`}
        className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-slate-50 dark:hover:bg-surface-2"
      >
        <span className="w-8 shrink-0 text-sm font-bold tabular-nums text-slate-300 transition-colors group-hover:text-brand dark:text-mist/40 dark:group-hover:text-brand-soft">
          {String(index + 1).padStart(2, "0")}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-slate-800 transition-colors group-hover:text-brand-deep dark:text-slate-100 dark:group-hover:text-brand-soft sm:text-base">
            {resolved.title}
          </h3>
          {resolved.excerpt && (
            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-mist">
              {resolved.excerpt}
            </p>
          )}
        </div>
        {topic.readingTime ? (
          <span className="hidden shrink-0 items-center gap-1 text-xs text-slate-400 dark:text-mist sm:inline-flex">
            <Clock className="h-3.5 w-3.5" />
            {dict.articles.readingTime.replace(
              "{min}",
              String(topic.readingTime)
            )}
          </span>
        ) : null}
        <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-brand dark:text-mist/40 dark:group-hover:text-brand-soft" />
      </Link>
    </li>
  );
}
