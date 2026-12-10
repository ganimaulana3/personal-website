"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  Clock,
  FolderKanban,
  List,
  Share2,
  Star,
  Wrench,
} from "lucide-react";
import { useI18n } from "@/components/global/I18nProvider";
import { BlurFade } from "@/components/magicui/blur-fade";
import {
  formatArticleDate,
  type ArticleSummary,
  type ResolvedArticleContent,
  type TocHeading,
} from "@/lib/articles";

interface ArticleDetailContentProps {
  article: ArticleSummary;
  resolved: ResolvedArticleContent;
  sanitizedHtml: string;
  toc: TocHeading[];
}

export default function ArticleDetailContent({
  article,
  resolved,
  sanitizedHtml,
  toc,
}: ArticleDetailContentProps) {
  const { locale, dict } = useI18n();
  const a = dict.articles;
  const [copied, setCopied] = useState(false);

  const dateLabel = formatArticleDate(
    article.publishedAt ?? article.createdAt,
    locale
  );
  const categoryLabel =
    a.filters[article.category as keyof typeof a.filters] ?? article.category;

  async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: resolved.title,
          text: resolved.excerpt ?? resolved.title,
          url,
        });
        return;
      } catch {
        // user cancelled or share unavailable — fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable
    }
  }

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <BlurFade delay={0.04}>
        <div className="space-y-4">
          <Link
            href="/articles"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-brand-deep dark:text-mist dark:hover:text-brand-soft"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {a.backToList}
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand-deep dark:text-brand-soft">
              {categoryLabel}
            </span>
            {article.isFeatured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                <Star className="h-3 w-3 fill-current" />
                {a.featured}
              </span>
            )}
          </div>

          <h1 className="text-2xl font-bold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            {resolved.title}
          </h1>

          {resolved.excerpt && (
            <p className="text-base leading-relaxed text-slate-600 dark:text-mist sm:text-lg">
              {resolved.excerpt}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-y border-slate-200 py-3 text-xs text-slate-500 dark:border-line dark:text-mist">
            <div className="flex flex-wrap items-center gap-4">
              {dateLabel && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  {dateLabel}
                </span>
              )}
              {article.readingTime && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  {a.readingTime.replace("{min}", String(article.readingTime))}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-line dark:bg-surface dark:text-slate-200 dark:hover:bg-surface-2"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  {a.copied}
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  {a.share}
                </>
              )}
            </button>
          </div>
        </div>
      </BlurFade>

      {article.coverImage && (
        <BlurFade delay={0.08}>
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-line dark:bg-surface-2">
            <Image
              src={article.coverImage}
              alt={resolved.title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          </div>
        </BlurFade>
      )}

      {toc.length >= 2 && (
        <BlurFade delay={0.1}>
          <nav
            aria-label={a.tocTitle}
            className="rounded-2xl border border-slate-200 bg-white/80 p-5 dark:border-line dark:bg-surface/80"
          >
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-mist">
              <List className="h-3.5 w-3.5" />
              {a.tocTitle}
            </div>
            <ul className="space-y-1.5 text-sm">
              {toc.map((heading) => (
                <li
                  key={heading.id}
                  className={heading.level === 3 ? "pl-4" : undefined}
                >
                  <a
                    href={`#${heading.id}`}
                    className="text-slate-600 transition-colors hover:text-brand-deep dark:text-mist dark:hover:text-brand-soft"
                  >
                    {heading.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </BlurFade>
      )}

      <BlurFade delay={0.12}>
        <div
          className="article-content"
          dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
        />
      </BlurFade>

      {article.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-6 dark:border-line">
          {article.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 dark:border-line dark:bg-surface dark:text-mist"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {(article.relatedTool || article.relatedProjectSlug) && (
        <div className="grid gap-4 border-t border-slate-200 pt-6 dark:border-line sm:grid-cols-2">
          {article.relatedTool && (
            <Link
              href={`/tools/${article.relatedTool}`}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-brand/50 dark:border-line dark:bg-surface dark:hover:border-brand/50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand-deep dark:text-brand-soft">
                  <Wrench className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-mist">
                    {a.relatedToolLabel}
                  </p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {a.relatedToolCta} ({article.relatedTool})
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand" />
            </Link>
          )}

          {article.relatedProjectSlug && (
            <Link
              href={`/projects/${article.relatedProjectSlug}`}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-brand/50 dark:border-line dark:bg-surface dark:hover:border-brand/50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand-deep dark:text-brand-soft">
                  <FolderKanban className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-mist">
                    {a.relatedProjectLabel}
                  </p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {a.relatedProjectCta}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand" />
            </Link>
          )}
        </div>
      )}
    </article>
  );
}
