"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useI18n } from "@/components/global/I18nProvider";
import { BlurFade } from "@/components/magicui/blur-fade";
import { ArrowRight, Award, ExternalLink } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    formatTimelineYear,
    resolveCategoryLabel,
    resolveTimelineText,
    type TimelineCategoryData,
    type TimelineItemData,
} from "@/lib/timeline";
import { getTimelineIcon } from "@/lib/timeline-icons";

export type JourneyCategory = string;

interface JourneyFilterTabsProps {
    activeTab?: JourneyCategory;
    onTabChange?: (tab: JourneyCategory) => void;
    items?: TimelineItemData[];
    categories?: TimelineCategoryData[];
}

interface DisplayItem {
    key: string;
    href: string;
    year: string;
    title: string;
    subtitle: string;
    certificateUrl: string | null;
}

interface CertificatePreview {
    title: string;
    subtitle: string;
    url: string;
}

function isPdfUrl(url: string): boolean {
    const clean = url.split(/[?#]/)[0]?.toLowerCase() ?? "";
    return clean.endsWith(".pdf");
}

export default function JourneyContent({ activeTab, onTabChange, items: timelineItems, categories }: JourneyFilterTabsProps) {
    const { dict, locale } = useI18n();

    const categoryList = categories ?? [];
    const defaultSlug = categoryList[0]?.slug ?? 'career';

    // State internal jika komponen digunakan tanpa state dari parent (uncontrolled)
    const [internalTab, setInternalTab] = useState<JourneyCategory>(defaultSlug);
    const [selectedCertificate, setSelectedCertificate] = useState<CertificatePreview | null>(null);
    const rawTab = activeTab ?? internalTab;
    // Kompatibilitas jika caller masih mengirim 'experience'
    const currentSlug =
        rawTab === 'experience' && !categoryList.some((c) => c.slug === 'experience')
            ? 'career'
            : rawTab;
    const activeCategory =
        categoryList.find((c) => c.slug === currentSlug) ?? categoryList[0];
    const effectiveSlug = activeCategory?.slug ?? currentSlug;

    const handleSelect = (tab: JourneyCategory) => {
        setInternalTab(tab);
        onTabChange?.(tab);
    };

    const titleAccentIndex = dict.journey.mainTitle.lastIndexOf(" ");
    const titleStart =
        titleAccentIndex > 0
            ? dict.journey.mainTitle.slice(0, titleAccentIndex + 1)
            : "";
    const titleAccent =
        titleAccentIndex > 0
            ? dict.journey.mainTitle.slice(titleAccentIndex + 1)
            : dict.journey.mainTitle;

    const tabs: { id: JourneyCategory; label: string; icon: React.ReactNode }[] = categoryList.map((cat) => {
        const Icon = getTimelineIcon(cat.icon);
        return {
            id: cat.slug,
            label: resolveCategoryLabel(cat, locale),
            icon: <Icon className="h-4 w-4" />,
        };
    });

    const items: DisplayItem[] = (timelineItems ?? [])
        .filter((i) => i.type === effectiveSlug)
        .map((item) => ({
            key: item.id,
            href: "#",
            year: item.year,
            title: resolveTimelineText(item, locale, "title") ?? "",
            subtitle: resolveTimelineText(item, locale, "subtitle") ?? "",
            certificateUrl: item.certificateUrl,
        }));

    return (
        <>
            <div className="relative z-10 mx-auto max-w-6xl space-y-6 md:space-y-8">
                <div className="flex w-full max-w-full flex-col space-y-1.5 sm:max-w-md md:max-w-xl md:space-y-2.5">
                    {/* Header halaman */}
                    <BlurFade delay={0}>
                    <div className="flex items-center gap-2">
                        <span
                            className="select-none text-base font-black tracking-tighter text-brand transition-colors duration-300 dark:text-brand-soft sm:text-lg"
                            aria-hidden="true"
                        >
                            {"//"}
                        </span>
                        <p className="text-xs font-semibold tracking-wider text-slate-500 transition-colors duration-300 dark:text-mist">
                            {dict.journey.subtitle}
                        </p>
                    </div>
                    </BlurFade>

                    {/* Judul Utama */}
                    <BlurFade delay={0.05}>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 transition-colors duration-300 dark:text-white sm:text-4xl">
                        {titleStart}
                        <span className="text-brand dark:text-brand-soft">{titleAccent}</span>
                    </h1>
                    </BlurFade>

                    {/* Deskripsi Singkat */}
                    <BlurFade delay={0.1}>
                    <p className="text-sm leading-relaxed text-slate-500 transition-colors duration-300 dark:text-mist sm:text-base">
                        {dict.journey.description}
                    </p>
                    </BlurFade>

                    {/* Filter Tabs */}
                    <BlurFade delay={0.15}>
                    <div
                        role="tablist"
                        aria-label="Filter kategori perjalanan karir"
                        className="mt-6 flex flex-nowrap items-center gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-wrap md:overflow-visible"
                    >
                        {tabs.map((tab) => {
                            const isActive = effectiveSlug === tab.id;

                            return (
                                <button
                                    key={tab.id}
                                    role="tab"
                                    aria-selected={isActive}
                                    onClick={() => handleSelect(tab.id)}
                                    className={`inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-medium transition-all duration-200 ${isActive
                                        ? 'bg-brand text-white shadow-lg shadow-brand/25'
                                        : 'border border-slate-200 bg-white text-slate-600 hover:border-brand/40 hover:text-brand dark:border-line dark:bg-surface-2 dark:text-mist dark:hover:text-white'
                                        }`}
                                >
                                    {tab.icon}
                                    <span>{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>
                    </BlurFade>

                    {/* Timeline — difilter oleh tab aktif */}
                    <BlurFade delay={0.2}>
                    <div className="relative mt-6">
                        {items.length === 0 ? (
                            <p className="text-sm text-slate-400 dark:text-mist/70">
                                {dict.common.empty}
                            </p>
                        ) : (
                        <div className="relative ml-2 space-y-3 border-l-2 border-brand/30 pl-5">
                            {items.map((item) => (
                                <div
                                    key={item.key}
                                    className="group relative rounded-lg px-3 py-2 -mx-3 transition-colors duration-300 hover:bg-brand/5 dark:hover:bg-brand/10"
                                >
                                    <span className="absolute -left-[27px] top-3.5 h-3 w-3 rounded-full bg-brand ring-4 ring-white transition-transform duration-300 group-hover:scale-125 dark:bg-brand-soft dark:ring-surface" />
                                    <Link href={item.href} className="block">
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <p className="text-xs text-slate-500 dark:text-mist">{formatTimelineYear(item.year, locale)}</p>
                                                <h3 className="mt-0.5 text-sm font-semibold text-slate-900 transition-colors duration-300 group-hover:text-brand dark:text-white dark:group-hover:text-brand-soft">
                                                    {item.title}
                                                </h3>
                                                <p className="text-xs italic text-slate-500 dark:text-mist">{item.subtitle}</p>
                                            </div>
                                            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-300 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100 group-hover:text-brand dark:text-slate-600" />
                                        </div>
                                    </Link>
                                    {activeCategory?.showCertificate && (
                                        <div className="mt-2.5">
                                            <button
                                                type="button"
                                                disabled={!item.certificateUrl}
                                                title={!item.certificateUrl ? dict.journey.certificateUnavailable : undefined}
                                                onClick={() => {
                                                    if (!item.certificateUrl) return;
                                                    setSelectedCertificate({
                                                        title: item.title,
                                                        subtitle: item.subtitle,
                                                        url: item.certificateUrl,
                                                    });
                                                }}
                                                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all duration-200 ${
                                                    item.certificateUrl
                                                        ? 'cursor-pointer border-slate-200 bg-white text-slate-700 hover:border-brand/40 hover:text-brand dark:border-line dark:bg-surface-2 dark:text-slate-200 dark:hover:border-brand-soft/40 dark:hover:text-brand-soft'
                                                        : 'cursor-not-allowed border-slate-200/70 bg-slate-50 text-slate-400 opacity-60 dark:border-line/60 dark:bg-surface-2/40 dark:text-mist/50'
                                                }`}
                                            >
                                                <Award className="h-3.5 w-3.5 text-brand dark:text-brand-soft" />
                                                <span>{dict.journey.viewCertificate}</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                        )}
                    </div>
                    </BlurFade>
                </div>
            </div>

            <Dialog
                open={Boolean(selectedCertificate)}
                onOpenChange={(open) => {
                    if (!open) setSelectedCertificate(null);
                }}
            >
                <DialogContent className="sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            {dict.journey.certificateModalTitle} — {selectedCertificate?.title}
                        </DialogTitle>
                        {selectedCertificate?.subtitle && (
                            <DialogDescription>{selectedCertificate.subtitle}</DialogDescription>
                        )}
                    </DialogHeader>

                    {selectedCertificate && (
                        <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50 dark:border-line dark:bg-surface-2">
                            {isPdfUrl(selectedCertificate.url) ? (
                                <iframe
                                    src={selectedCertificate.url}
                                    title={selectedCertificate.title}
                                    className="h-[65vh] w-full"
                                />
                            ) : (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={selectedCertificate.url}
                                    alt={`${dict.journey.certificateModalTitle} ${selectedCertificate.title}`}
                                    className="max-h-[65vh] w-full object-contain"
                                />
                            )}
                        </div>
                    )}

                    <DialogFooter>
                        {selectedCertificate && (
                            <a
                                href={selectedCertificate.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-brand/90"
                            >
                                <ExternalLink className="h-3.5 w-3.5" />
                                <span>{dict.journey.openInNewTab}</span>
                            </a>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}