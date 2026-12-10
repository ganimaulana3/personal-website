"use client";

import Image from "next/image";
import Link from "next/link";
import { Calendar, Clock, ArrowUpRight, Star } from "lucide-react";
import { useI18n } from "@/components/global/I18nProvider";
import {
  formatArticleDate,
  resolveArticleLocale,
  type ArticleSummary,
} from "@/lib/articles";

export default function ArticleCard({ article }: { article: ArticleSummary }) {
  const { locale, dict } = useI18n();
  const a = dict.articles;
  const resolved = resolveArticleLocale(article, locale);
  const dateLabel = formatArticleDate(
    article.publishedAt ?? article.createdAt,
    locale
  );
  const categoryLabel =
    a.filters[article.category as keyof typeof a.filters] ?? article.category;

  return (
    <Link
      href={`/articles/${article.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:border-brand/50 hover:shadow-md dark:border-line dark:bg-surface dark:hover:border-brand/50"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-surface-2">
        {article.coverImage ? (
          <Image
            src={article.coverImage}
            alt={resolved.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand/10 via-slate-100 to-slate-200 dark:from-brand/15 dark:via-surface dark:to-ink-900">
            <span className="text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-mist">
              {categoryLabel}
            </span>
          </div>
        )}

        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-800 backdrop-blur-sm dark:bg-ink-950/80 dark:text-slate-100">
            {categoryLabel}
          </span>
          {article.isFeatured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/90 px-2 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
              <Star className="h-3 w-3 fill-current" />
              {a.featured}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2.5 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-mist">
          {dateLabel && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {dateLabel}
            </span>
          )}
          {article.readingTime && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {a.readingTime.replace("{min}", String(article.readingTime))}
            </span>
          )}
        </div>

        <h2 className="line-clamp-2 text-base font-bold text-slate-900 transition-colors group-hover:text-brand-deep dark:text-white dark:group-hover:text-brand-soft sm:text-lg">
          {resolved.title}
        </h2>

        {resolved.excerpt && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-mist">
            {resolved.excerpt}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between pt-4">
          <div className="flex flex-wrap gap-1.5">
            {article.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-surface-2 dark:text-mist"
              >
                #{tag}
              </span>
            ))}
          </div>
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors group-hover:bg-brand group-hover:text-white dark:bg-surface-2 dark:text-mist">
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
