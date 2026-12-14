"use client";

import Image from "next/image";
import { BadgeCheck, ChartNoAxesCombined, ExternalLink, Globe } from "lucide-react";
import { useI18n } from "@/components/global/I18nProvider";
import { BlurFade } from "@/components/magicui/blur-fade";
import {
  DEFAULT_CREATOR_INSIGHT,
  type CreatorInsightData,
} from "@/lib/tiktok/types";

export default function InsightsContent({
  data = DEFAULT_CREATOR_INSIGHT,
}: {
  data?: CreatorInsightData;
}) {
  const { dict } = useI18n();
  const t = dict.insights;

  const statItems = [
    { label: t.stats.followers, value: data.metrics.followers },
    { label: t.stats.averageViews, value: data.metrics.averageViews },
    { label: t.stats.medianViews, value: data.metrics.medianViews },
    { label: t.stats.totalViews, value: data.metrics.totalViews },
    { label: t.stats.engagement, value: data.metrics.engagement },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-8">
      {/* Page Header */}
      <BlurFade delay={0} className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-brand-deep shadow-xs dark:border-line dark:bg-surface dark:text-brand-soft">
          <ChartNoAxesCombined className="h-3.5 w-3.5" />
          <span>{t.eyebrow}</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          {t.title}
        </h1>
        <p className="text-sm text-slate-600 sm:text-base dark:text-mist">
          {t.subtitle}
        </p>
      </BlurFade>

      {/* Creator Profile & Metrics Card */}
      <BlurFade delay={0.08}>
        <section
          aria-label={data.handle}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-line dark:bg-surface dark:shadow-none"
        >
          {/* Card Header */}
          <div className="flex items-center gap-4 border-b border-slate-200 p-5 sm:gap-5 sm:p-6 dark:border-line">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100 sm:h-[72px] sm:w-[72px] dark:border-line dark:bg-ink-900">
              <Image
                src={data.avatarUrl}
                alt={data.handle}
                fill
                sizes="72px"
                unoptimized={data.avatarUrl.startsWith("http")}
                className="object-cover"
                priority
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-white">
                  {data.handle}
                </h2>
                {data.verified && (
                  <BadgeCheck
                    className="h-5 w-5 shrink-0 text-emerald-500 dark:text-emerald-400"
                    aria-label="Verified"
                  />
                )}
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
                  <Globe className="h-4 w-4 shrink-0" />
                  <span>{t.publicProfile}</span>
                </span>

                <a
                  href={data.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-slate-600 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-slate-900 dark:text-slate-300 dark:decoration-slate-600 dark:hover:text-white"
                >
                  <span>{t.openOnTikTok}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                </a>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-px bg-slate-200 sm:grid-cols-3 dark:bg-line">
            {statItems.map((item) => (
              <div
                key={item.label}
                className="bg-white p-5 sm:p-6 dark:bg-surface"
              >
                <p className="text-xs font-medium text-slate-500 sm:text-sm dark:text-mist">
                  {item.label}
                </p>
                <p className="mt-2 text-xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-2xl dark:text-white">
                  {item.value}
                </p>
              </div>
            ))}
            {/* Empty filler cell to keep grid dividers clean */}
            <div
              className="bg-white p-5 sm:p-6 dark:bg-surface"
              aria-hidden="true"
            />
          </div>
        </section>
      </BlurFade>

      {/* Performance Highlights */}
      <BlurFade delay={0.16} className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-mist">
          {t.highlightsTitle}
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          {t.highlights.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 transition-colors dark:border-line dark:bg-surface"
            >
              <p className="text-xs font-medium text-slate-500 dark:text-mist">
                {item.label}
              </p>
              <p className="mt-1.5 text-xl font-bold tracking-tight text-brand-deep tabular-nums dark:text-brand-soft">
                {item.value}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-mist">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </BlurFade>
    </div>
  );
}
