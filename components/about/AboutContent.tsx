"use client"

import { useI18n } from "@/components/global/I18nProvider";
import { Code2, PenLine, FolderClosed, Calendar, GraduationCap, Rocket, ArrowRight, Briefcase, UserRound, type LucideIcon } from "lucide-react";
import BackgroundFX from "./BackgroundFX";
import TimelineCard from "../TimelineCard";
import { BlurFade } from "@/components/magicui/blur-fade";
import {
    getTimelinePreviewItems,
    resolveTimelineText,
    type TimelineItemData,
} from "@/lib/timeline";
import { hexWithAlpha, type SkillData } from "@/lib/skills";
import type { CSSProperties } from "react";
import { getProfile } from "@/lib/profile";

interface AboutSkill {
    name: string;
    badge: string;
    badgeClassName?: string;
    badgeStyle?: CSSProperties;
}

function toAboutSkill(skill: SkillData): AboutSkill {
    return {
        name: skill.name,
        badge: skill.badge ?? skill.name.replace(/[^a-zA-Z0-9]/g, "").slice(0, 2),
        badgeStyle: skill.color
            ? {
                backgroundColor: hexWithAlpha(skill.color, 0.15) ?? undefined,
                color: skill.color,
            }
            : undefined,
    };
}

type ProfileData = Awaited<ReturnType<typeof getProfile>>;

export default function AboutContent({
    profile,
    timelineItems,
    skills,
    stats: statValues,
}: {
    profile: ProfileData;
    timelineItems?: TimelineItemData[];
    skills?: SkillData[];
    stats?: { projects?: number; experience?: number };
}) {
    const { dict, locale } = useI18n();
    const isJp = locale === "jp";

    const translation =
        profile?.translations?.find((t) => t.locale === locale) ??
        profile?.translations?.find((t) => t.locale === "id") ??
        profile?.translations?.[0];

    const nameSeparator = isJp ? "・" : " ";

    const hero = {
        name: (translation?.firstName ?? dict.hero.name).trim(),
        lastName: (translation?.lastName ?? dict.hero.lastName).replace(/^[\s・]+/, ""),
        lastGreeting: translation?.nameSuffix ?? dict.hero.lastGreeting,
        tagline: translation?.tagline ?? dict.hero.tagline,
        description: translation?.description ?? dict.hero.description,
        aboutText: translation?.aboutText ?? dict.home.aboutText,
        avatarUrl: profile?.avatarUrl ?? null,
    };

    // Data badge (bisa juga dipindahkan ke file dictionary i18n jika perlu)
    const badges = [
        { label: "Developer", icon: Code2 },
        { label: "Content Creator", icon: PenLine },
    ];

    // JP pakai counter "件" (project) / "年" (tahun); locale lain pakai "+".
    const formatStatValue = (n: number, unit: string) =>
        isJp ? `${n}${unit}以上` : `${n}+`;

    // Stat pendidikan: educationText admin -> judul timeline -> placeholder
    const educationItem = (timelineItems ?? []).find((i) => i.type === "education");
    const educationTitle = educationItem
        ? resolveTimelineText(educationItem, locale, "title")
        : null;
    const educationValue =
        translation?.educationText?.trim() ||
        educationTitle ||
        "—";
    const educationShortValue =
        translation?.educationTextShort?.trim() || educationValue;

    const stats: {
        value: string;
        shortValue?: string;
        label: string;
        shortLabel?: string;
        icon: LucideIcon;
    }[] = [
        {
            value:
                statValues?.projects !== undefined
                    ? formatStatValue(statValues.projects, "件")
                    : "—",
            label: dict.home.stats.projects,
            icon: FolderClosed,
        },
        {
            value:
                statValues?.experience !== undefined
                    ? formatStatValue(statValues.experience, "年")
                    : "—",
            label: dict.home.stats.experience,
            shortLabel: dict.home.stats.experienceShort,
            icon: Calendar,
        },
        {
            value: educationValue,
            shortValue: educationShortValue,
            label: dict.home.stats.education,
            icon: GraduationCap,
        },
    ];

    // Prioritaskan skill featured; sisanya tetap ditampilkan sebagai cadangan.
    const dbSkills = skills?.length
        ? [...skills.filter((s) => s.isFeatured), ...skills.filter((s) => !s.isFeatured)]
        : [];
    const skillItems: AboutSkill[] = dbSkills.slice(0, 10).map(toAboutSkill);

    return (
    <BackgroundFX>
        <div className="relative z-10 mx-auto max-w-6xl space-y-6 md:space-y-8">

            {/* ===== HERO: teks kiri + foto kanan ===== */}
            <BlurFade delay={0}>
            <div className="relative">
                {/* Teks — lebar dibatasi ~55% di mobile dan 50% di desktop agar tidak tertabrak foto */}
                <div className="flex max-w-[235px] flex-col space-y-1.5 sm:max-w-md md:max-w-xl md:space-y-2.5">
                    <div className="flex items-center gap-2">
                        <span
                            className="text-brand dark:text-brand-soft font-black text-base select-none tracking-tighter transition-colors duration-300"
                            aria-hidden="true"
                        >{"//"}</span>
                        <h2 className="text-xs font-semibold text-slate-600 tracking-wide transition-colors duration-300 dark:text-mist sm:text-sm">
                            {dict.home.aboutTitle}
                        </h2>
                    </div>

                    <h1 className="text-2xl font-bold leading-tight sm:text-4xl md:text-6xl md:font-extrabold md:leading-[1.05] md:tracking-tight">
                        {hero.name}
                        <span className="text-brand dark:text-brand-soft">
                            {nameSeparator}{hero.lastName}
                        </span>
                        {hero.lastGreeting}
                    </h1>

                    {/* Tagline & Garis bawah pendek (w-12) sesuai gambar referensi */}
                    <div className="space-y-2 pt-0.5">
                        <p className="text-xs font-medium text-slate-700 transition-colors duration-300 dark:text-mist sm:text-sm md:text-base">
                            {hero.tagline}
                        </p>
                        <div className="h-[2px] w-12 rounded-full bg-brand dark:bg-brand-soft" />
                    </div>

                    <p className="relative z-10 pt-2 text-xs leading-relaxed text-slate-500 transition-colors duration-300 dark:text-mist/80 sm:text-sm md:text-base">
                        {hero.description}
                    </p>
                </div>

                {/* Foto — center vertikal terhadap blok hero saja */}
                {hero.avatarUrl ? (
                    <img
                        src={hero.avatarUrl}
                        alt={`${hero.name} ${hero.lastName}`}
                        className="pointer-events-none absolute right-0 top-1/2 z-0 h-52 w-52 -translate-y-1/2 object-contain object-bottom sm:h-80 sm:w-80 md:h-[420px] md:w-[420px]"
                    />
                ) : (
                    <div className="pointer-events-none absolute right-0 top-1/2 z-0 flex h-52 w-52 -translate-y-1/2 items-center justify-center rounded-full bg-slate-100 text-slate-300 dark:bg-surface-2 dark:text-mist sm:h-80 sm:w-80 md:h-[420px] md:w-[420px]">
                        <UserRound className="h-20 w-20 sm:h-28 sm:w-28 md:h-36 md:w-36" />
                    </div>
                )}
            </div>
            </BlurFade>

            {/* 2. Bagian Tengah: Deretan Badge Skill */}
            <BlurFade delay={0.08}>
            <div className="relative z-10 mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3 md:mt-8">
                {badges.map((badge, index) => {
                    const Icon = badge.icon;
                    return (
                        <div
                            key={index}
                            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm backdrop-blur-md transition-all duration-300 hover:border-brand/50 dark:border-line dark:bg-surface-2/80 dark:text-slate-200 dark:hover:border-brand-soft/60 sm:px-4 sm:py-2 sm:text-sm"
                        >
                            <Icon className="h-3.5 w-3.5 text-brand dark:text-brand-soft sm:h-4 sm:w-4" />
                            <span>{badge.label}</span>
                        </div>
                    );
                })}
            </div>
            </BlurFade>

            {/* 3. Bagian Bawah: Kartu Stats (3 Kolom) */}
            <BlurFade delay={0.16}>
            <div className="relative z-10 mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-lg backdrop-blur-md transition-colors duration-300 dark:border-line dark:bg-surface/90 dark:shadow-brand/5 sm:p-7 md:mt-10">
                {/* Aksen pendaran cahaya ungu halus di bagian atas kartu (sesuai referensi) */}
                <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-soft/50 to-transparent"
                    aria-hidden="true"
                />
                <div
                    className="pointer-events-none absolute -top-12 left-1/2 h-24 w-3/4 -translate-x-1/2 rounded-full bg-brand/15 blur-2xl"
                    aria-hidden="true"
                />

                <div className="relative grid grid-cols-3 divide-x divide-slate-200/70 dark:divide-line/60">
                    {stats.map((stat, index) => {
                        const Icon = stat.icon;
                        return (
                            <div
                                key={index}
                                className="flex flex-col items-center justify-center px-2 text-center sm:px-4"
                            >
                                <Icon className="mb-2 h-6 w-6 text-brand dark:text-brand-soft sm:mb-3 sm:h-7 sm:w-7" />
                                <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl md:text-3xl">
                                    <span className="sm:hidden">
                                        {stat.shortValue ?? stat.value}
                                    </span>
                                    <span className="hidden sm:inline">
                                        {stat.value}
                                    </span>
                                </span>
                                {stat.label && (
                                    <span className="mt-1 text-[11px] font-medium text-slate-500 dark:text-mist sm:text-xs md:text-sm">
                                        <span className="sm:hidden">
                                            {stat.shortLabel ?? stat.label}
                                        </span>
                                        <span className="hidden sm:inline">
                                            {stat.label}
                                        </span>
                                    </span>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
            </BlurFade>

            {/* 4. Bagian My Story */}
            <BlurFade delay={0.24}>
            <div className="relative z-10 mt-8 md:mt-12">
                {/* Judul Section */}
                <div className="flex items-center gap-2.5">
                    <span
                        className="select-none text-base font-black tracking-tighter text-brand transition-colors duration-300 dark:text-brand-soft sm:text-lg"
                        aria-hidden="true"
                    >{"//"}</span>
                    <h3 className="text-base font-semibold tracking-wide text-slate-800 transition-colors duration-300 dark:text-white sm:text-lg">
                        {dict.home.aboutTitle}
                    </h3>
                </div>

                {/* Paragraf Cerita (Kiri) & Aksen Tulisan Miring (Kanan) sejajar di semua layar */}
                <div className="mt-3 flex flex-row items-center justify-between gap-4 sm:gap-8">
                    <p className="w-[70%] text-xs leading-relaxed text-slate-600 transition-colors duration-300 dark:text-mist sm:w-3/4 sm:text-sm md:text-base">
                        {hero.aboutText}
                    </p>

                    {/* Aksen Tulisan Miring di Kanan */}
                    <div className="flex w-[30%] shrink-0 items-center justify-center sm:w-1/4">
                        <p
                            className="-rotate-6 select-none text-center font-serif text-xl font-bold italic leading-tight tracking-tight text-brand/85 transition-transform duration-300 hover:rotate-0 dark:text-brand-soft/90 sm:text-3xl md:text-4xl"
                            aria-hidden="true"
                        >
                            {"</>"}
                            <br />
                            Coding!
                        </p>
                    </div>
                </div>
            </div>
            </BlurFade>

            {/* 5. Bagian Karir & Pendidikan */}
            <BlurFade delay={0.32}>
            <div className="relative z-10 mt-8 md:mt-12">
                <div className="grid gap-4 sm:grid-cols-2 md:gap-6">
                    {/* Karir */}
                    <TimelineCard
                        title={dict.home.careerTitle}
                        icon={<Briefcase className="h-5 w-5" />}
                        items={getTimelinePreviewItems(timelineItems, "career", locale, 2)}
                    />

                    {/* Pendidikan */}
                    <TimelineCard
                        title={dict.home.educationTitle}
                        icon={<GraduationCap className="h-5 w-5" />}
                        items={getTimelinePreviewItems(timelineItems, "education", locale, 2)}
                    />
                </div>
            </div>
            </BlurFade>

            {/* 7. Bagian Banner CTA: Let's work together! */}
            <BlurFade delay={0.4}>
            <div className="relative z-10 mt-8 md:mt-12">
                <a
                    href="#contact"
                    className="group relative flex items-center justify-between gap-4 overflow-hidden rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-lg backdrop-blur-md transition-all duration-300 hover:border-brand/60 dark:border-line dark:bg-surface/90 dark:hover:border-brand-soft/60 sm:p-6"
                >
                    {/* Efek gradasi pendaran ungu di sisi kiri banner (sesuai referensi) */}
                    <div
                        className="pointer-events-none absolute -left-10 top-1/2 h-36 w-52 -translate-y-1/2 rounded-full bg-brand/25 blur-2xl transition-opacity duration-300 group-hover:opacity-90"
                        aria-hidden="true"
                    />
                    <div
                        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-brand-soft/50 via-brand/20 to-transparent"
                        aria-hidden="true"
                    />

                    {/* Kiri: Ikon Roket & Teks */}
                    <div className="relative flex items-center gap-4 sm:gap-5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-brand transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 dark:text-brand-soft sm:h-14 sm:w-14">
                            <Rocket className="h-8 w-8 sm:h-10 sm:w-10" strokeWidth={1.5} />
                        </div>

                        <div className="space-y-1">
                            <h3 className="text-base font-semibold text-slate-900 transition-colors duration-300 dark:text-white sm:text-lg">
                                {dict.about.cta.title}
                            </h3>
                            <p className="max-w-md text-xs leading-relaxed text-slate-500 transition-colors duration-300 dark:text-mist sm:text-sm">
                                {dict.about.cta.description}
                            </p>
                        </div>
                    </div>

                    {/* Kanan: Tombol Panah Lingkaran */}
                    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-100/80 text-slate-700 transition-all duration-300 group-hover:border-brand group-hover:bg-brand group-hover:text-white dark:border-line dark:bg-surface-2 dark:text-slate-200 dark:group-hover:border-brand-soft dark:group-hover:bg-brand sm:h-12 sm:w-12">
                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 sm:h-5 sm:w-5" />
                    </div>
                </a>
            </div>
            </BlurFade>

        </div>
    </BackgroundFX>
);
}
