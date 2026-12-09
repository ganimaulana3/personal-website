"use client";

import Link from "next/link";
import { ArrowLeft, CalendarDays } from 'lucide-react';
import { BlurFade } from "@/components/magicui/blur-fade";
import { useI18n } from "@/components/global/I18nProvider";
import {
  formatTimelineYear,
  resolveCategoryLabel,
  resolveTimelineText,
  type TimelineCategoryData,
  type TimelineItemData,
} from "@/lib/timeline";
import { getTimelineIcon } from "@/lib/timeline-icons";

export default function DetailContent({
  item,
  category,
}: {
  item: TimelineItemData | null;
  category?: TimelineCategoryData | null;
}) {
  const { dict, locale } = useI18n();

  if (!item) {
    return (
      <>
        <div className="relative z-10 py-16 text-center">
          <h1 className="text-2xl font-bold text-slate-900 transition-colors dark:text-white">
            Item tidak ditemukan
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-mist">
            Data perjalanan yang Anda cari tidak tersedia.
          </p>
          <Link
            href="/about/journey"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand/90"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Journey
          </Link>
        </div>
      </>
    );
  }

  const TypeIcon = getTimelineIcon(
    category?.icon ?? (item.type === "education" ? "graduation-cap" : "briefcase")
  );
  const typeLabel = category
    ? resolveCategoryLabel(category, locale)
    : item.type === "career"
      ? dict.home.careerTitle
      : item.type === "education"
        ? dict.home.educationTitle
        : item.type;

  const title = resolveTimelineText(item, locale, "title") ?? "";
  const subtitle = resolveTimelineText(item, locale, "subtitle");
  const description = resolveTimelineText(item, locale, "description");
  const year = formatTimelineYear(item.year, locale);

  const paragraphs = (description ?? "")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      <div className="relative z-10">
        <Link
          href="/about/journey"
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-brand dark:text-mist dark:hover:text-brand-soft"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Journey
        </Link>

        {/* Hero */}
        <BlurFade delay={0}>
        <section aria-label="Hero" className="flex items-center justify-between gap-4">
          <div className="flex-1">
            <div className="mb-3.5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 backdrop-blur-sm transition-colors dark:border-line dark:bg-surface-2/80">
              <TypeIcon className="h-3.5 w-3.5 text-brand dark:text-brand-soft" />
              <span className="text-xs font-medium text-slate-600 dark:text-slate-200">
                {typeLabel}
              </span>
            </div>

            <h1 className="text-2xl leading-tight font-bold tracking-tight text-slate-900 transition-colors dark:text-white sm:text-3xl">
              {title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 transition-colors dark:text-mist sm:text-sm">
              {subtitle && <span>{subtitle}</span>}
              {subtitle && year && (
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">•</span>
              )}
              {year && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4 shrink-0 text-brand dark:text-brand-soft" />
                  {year}
                </span>
              )}
            </div>
          </div>
        </section>
        </BlurFade>

        {/* Deskripsi */}
        <BlurFade delay={0.08}>
        <section aria-label="Detail" className="relative mt-8">
          {paragraphs.length > 0 ? (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white/90 p-5 backdrop-blur-sm transition-colors dark:border-line dark:bg-surface/90 sm:p-6">
              {paragraphs.map((p, i) => (
                <p
                  key={i}
                  className="text-sm leading-relaxed text-slate-600 transition-colors dark:text-slate-200 sm:text-base"
                >
                  {p}
                </p>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-slate-200 p-5 text-sm text-slate-500 dark:border-line dark:text-mist">
              Belum ada deskripsi untuk item ini.
            </p>
          )}
        </section>
        </BlurFade>
      </div>
    </>
  );
}
