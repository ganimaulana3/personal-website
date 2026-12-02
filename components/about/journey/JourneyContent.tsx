"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useI18n } from "@/components/global/I18nProvider";
import BackgroundFX from "./BackgroundFX";
import { ArrowRight, Briefcase, GraduationCap } from 'lucide-react';
import {
    resolveTimelineText,
    type TimelineItemData,
} from "@/lib/timeline";

export type JourneyCategory = 'experience' | 'education';

interface JourneyFilterTabsProps {
    activeTab?: JourneyCategory;
    onTabChange?: (tab: JourneyCategory) => void;
    items?: TimelineItemData[];
}

interface DisplayItem {
    key: string;
    href: string;
    year: string;
    title: string;
    subtitle: string;
}

export default function JourneyContent({ activeTab, onTabChange, items: timelineItems }: JourneyFilterTabsProps) {
    const { dict, locale } = useI18n();

    // State internal jika komponen digunakan tanpa state dari parent (uncontrolled)
    const [internalTab, setInternalTab] = useState<JourneyCategory>('experience');
    const currentTab = activeTab ?? internalTab;

    const handleSelect = (tab: JourneyCategory) => {
        setInternalTab(tab);
        onTabChange?.(tab);
    };

    const tabs: { id: JourneyCategory; label: string; icon: React.ReactNode }[] = [
        {
            id: 'experience',
            label: dict.home.careerTitle,
            icon: <Briefcase className="h-4 w-4" />,
        },
        {
            id: 'education',
            label: dict.home.stats.education,
            icon: <GraduationCap className="h-4 w-4" />,
        },
    ];

    // "experience" di UI == type "career" di database
    const dbType = currentTab === 'experience' ? 'career' : 'education';
    const dbItems = (timelineItems ?? []).filter((i) => i.type === dbType);

    // Fallback ke dictionary jika tabel timeline masih kosong
    const items: DisplayItem[] = dbItems.length
        ? dbItems.map((item) => ({
            key: item.id,
            href: `/about/journey/detail-journey?id=${item.id}`,
            year: item.year,
            title: resolveTimelineText(item, locale, "title") ?? "",
            subtitle: resolveTimelineText(item, locale, "subtitle") ?? "",
        }))
        : (currentTab === 'experience' ? dict.home.career : dict.home.education).map(
            (item, index) => ({
                key: `dict-${index}`,
                href: `/about/journey/detail-journey?tab=${currentTab}&item=${index}`,
                year: item.year,
                title: item.title,
                subtitle: item.subtitle,
            })
        );

    return (
        <BackgroundFX>
            <div className="relative z-10 py-4 md:py-10">
                {/* Header halaman */}
                <div className="flex items-center gap-2.5">
                    <span
                        className="select-none text-base font-black tracking-tighter text-brand transition-colors duration-300 dark:text-brand-soft sm:text-lg"
                        aria-hidden="true"
                    >
                        {"//"}
                    </span>
                    <p className="text-xs font-semibold tracking-wider text-slate-500 transition-colors duration-300 dark:text-mist">
                        My Career Journey
                    </p>
                </div>

                {/* Judul Utama */}
                <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 transition-colors duration-300 dark:text-white sm:text-4xl">
                    Journey{' '}
                    <span className="text-brand dark:text-brand-soft">Karir</span>
                </h1>

                {/* Deskripsi Singkat */}
                <p className="mt-3 text-sm leading-relaxed text-slate-500 transition-colors duration-300 dark:text-mist sm:text-base">
                    Perjalanan dan pencapaian saya dalam membangun solusi digital serta terus berkembang di dunia pengembangan perangkat lunak.
                </p>

                {/* Filter Tabs */}
                <div
                    role="tablist"
                    aria-label="Filter kategori perjalanan karir"
                    className="mt-6 flex items-center gap-3"
                >
                    {tabs.map((tab) => {
                        const isActive = currentTab === tab.id;

                        return (
                            <button
                                key={tab.id}
                                role="tab"
                                aria-selected={isActive}
                                onClick={() => handleSelect(tab.id)}
                                className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-all duration-200 ${isActive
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

                {/* Timeline — difilter oleh tab aktif */}
                <div className="relative mt-6">
                    <div className="relative ml-2 space-y-3 border-l-2 border-brand/30 pl-5">
                        {items.map((item) => (
                            <Link
                                key={item.key}
                                href={item.href}
                                className="group relative block rounded-lg px-3 py-2 -mx-3 transition-colors duration-300 hover:bg-brand/5 dark:hover:bg-brand/10"
                            >
                                <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full bg-brand ring-4 ring-white transition-transform duration-300 group-hover:scale-125 dark:bg-brand-soft dark:ring-surface" />
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <p className="text-xs text-slate-500 dark:text-mist">{item.year}</p>
                                        <h3 className="mt-0.5 text-sm font-semibold text-slate-900 transition-colors duration-300 group-hover:text-brand dark:text-white dark:group-hover:text-brand-soft">
                                            {item.title}
                                        </h3>
                                        <p className="text-xs italic text-slate-500 dark:text-mist">{item.subtitle}</p>
                                    </div>
                                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-300 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100 group-hover:text-brand dark:text-slate-600" />
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </BackgroundFX>
    );
}