"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useI18n } from "@/components/global/I18nProvider";
import { BlurFade } from "@/components/magicui/blur-fade";
import type { ArticleSummary } from "@/lib/articles";
import { groupRoadmapArticles, ROADMAP_STACK } from "@/lib/roadmap";
import LevelCard from "./LevelCard";

export default function RoadmapContent({
  articles,
}: {
  articles: ArticleSummary[];
}) {
  const { dict } = useI18n();
  const r = dict.roadmap;
  const groups = groupRoadmapArticles(articles);

  return (
    <div className="space-y-8">
      <BlurFade delay={0.05}>
        <header className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-deep dark:text-brand-soft">
            {r.subTitle}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            {r.mainTitle}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-mist sm:text-base">
            {r.description}
          </p>
        </header>
      </BlurFade>

      <BlurFade delay={0.1}>
        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-mist/70">
            {r.stackTitle}
          </h2>
          <div className="flex flex-wrap gap-2">
            {ROADMAP_STACK.map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 dark:border-line dark:bg-surface dark:text-mist"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </BlurFade>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {groups.map((group, index) => (
          <BlurFade key={group.level.tag} delay={0.1 + index * 0.04}>
            <LevelCard group={group} />
          </BlurFade>
        ))}
      </div>

      <BlurFade delay={0.2}>
        <div className="flex items-center justify-end rounded-2xl border border-dashed border-slate-200 bg-white/60 px-5 py-4 dark:border-line dark:bg-surface/40">
          <Link
            href="/articles"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-deep transition-colors hover:text-brand dark:text-brand-soft"
          >
            {dict.articles.backToList}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </BlurFade>
    </div>
  );
}
