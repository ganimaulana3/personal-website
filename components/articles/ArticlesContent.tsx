"use client";

import { useState } from "react";
import { BookOpen } from "lucide-react";
import { useI18n } from "@/components/global/I18nProvider";
import { BlurFade } from "@/components/magicui/blur-fade";
import ArticleCard from "./ArticleCard";
import {
  ARTICLE_CATEGORIES,
  type ArticleCategory,
  type ArticleSummary,
} from "@/lib/articles";

type FilterId = "all" | ArticleCategory;

export default function ArticlesContent({
  articles,
}: {
  articles: ArticleSummary[];
}) {
  const [activeCategory, setActiveCategory] = useState<FilterId>("all");
  const { dict } = useI18n();
  const a = dict.articles;

  const categories: FilterId[] = ["all", ...ARTICLE_CATEGORIES];
  const filtered =
    activeCategory === "all"
      ? articles
      : articles.filter((item) => item.category === activeCategory);

  return (
    <div className="space-y-8">
      <BlurFade delay={0.05}>
        <header className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-deep dark:text-brand-soft">
            {a.subTitle}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            {a.mainTitle}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-mist sm:text-base">
            {a.description}
          </p>
        </header>
      </BlurFade>

      <BlurFade delay={0.1}>
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categories.map((cat) => {
            const active = activeCategory === cat;
            const label = a.filters[cat];
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-brand text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-line dark:bg-surface dark:text-mist dark:hover:bg-surface-2"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </BlurFade>

      {articles.length === 0 ? (
        <BlurFade delay={0.15}>
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/60 px-6 py-16 text-center dark:border-line dark:bg-surface/40">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand/10 text-brand-deep dark:text-brand-soft">
              <BookOpen className="h-6 w-6" />
            </div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {a.emptyTitle}
            </h2>
            <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-mist">
              {a.emptyText}
            </p>
          </div>
        </BlurFade>
      ) : filtered.length === 0 ? (
        <BlurFade delay={0.15}>
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/60 px-6 py-16 text-center dark:border-line dark:bg-surface/40">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {a.noResultsTitle}
            </h2>
            <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-mist">
              {a.noResultsText}
            </p>
          </div>
        </BlurFade>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article, index) => (
            <BlurFade key={article.id} delay={0.12 + index * 0.04}>
              <ArticleCard article={article} />
            </BlurFade>
          ))}
        </div>
      )}
    </div>
  );
}
