"use client";

import Link from "next/link";
import Image, { getImageProps } from "next/image";
import { useState } from "react";
import Typewriter from "typewriter-effect";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  ArrowRight,
  CodeXml,
  CalendarDays,
  GraduationCap,
  Download,
  FileText,
  Briefcase,
  Send,
  UserRound,
  Globe,
  type LucideIcon,
} from "lucide-react";
import { Github, Linkedin, Instagram, Tiktok, Youtube, Discord } from "@/components/ShadcnIcons";
import ShiningStars from "@/components/ShiningStars";
import ShootingStars from "@/components/ShootingStars";
import BackgroundFX from "@/components/home/BackgroundFX";
import TimelineCard from "@/components/TimelineCard";
import SkillsCard from "@/components/SkillsCard";
import { useI18n } from "@/components/global/I18nProvider";
import type { getProfile } from "@/lib/profile";
import type { SkillData } from "@/lib/skills";
import {
  getTimelinePreviewItems,
  resolveTimelineText,
  type TimelineItemData,
} from "@/lib/timeline";

// Slot posisi di sekitar foto — tambah slot bebas, chip akan otomatis mengisi
const chipSlots = [
  "-left-10 top-8",
  "-right-6 bottom-12",
  "-left-8 bottom-20",
  "-right-10 top-14",
  "-left-14 top-1/3",
  "-right-14 top-2/3",
];

const socialIcons: Record<string, typeof Github> = {
  github: Github,
  linkedin: Linkedin,
  instagram: Instagram,
  tiktok: Tiktok,
  youtube: Youtube,
  discord: Discord,
};

const laptopImageProps = {
  alt: "",
  fill: true,
  sizes: "400px",
} as const;

const laptopPreloadSrcSets = {
  light: getImageProps({
    ...laptopImageProps,
    src: "/images/light/bg-laptop-light.png",
  }).props.srcSet,
  dark: getImageProps({
    ...laptopImageProps,
    src: "/images/dark/bg-laptop-dark.png",
  }).props.srcSet,
};

const laptopPreloadScript = `(function(){try{var t=localStorage.getItem("theme");var dark=t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches);var srcset=${JSON.stringify(laptopPreloadSrcSets)}[dark?"dark":"light"];if(!srcset)return;var l=document.createElement("link");l.rel="preload";l.as="image";l.setAttribute("imagesrcset",srcset);l.setAttribute("imagesizes","400px");l.setAttribute("fetchpriority","high");document.head.appendChild(l)}catch(e){}})()`;

function iconFor(key: string) {
  return socialIcons[key.toLowerCase()] ?? Send; // fallback icon generik
}

// Escape teks sebelum dimasukkan ke string HTML typewriter-effect
function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

type ProfileData = Awaited<ReturnType<typeof getProfile>>;

export default function HomeContent({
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

  // Stat pendidikan: judul item education pertama (tertinggi) sesuai locale
  const educationItem = (timelineItems ?? []).find((i) => i.type === "education");
  const educationTitle = educationItem
    ? resolveTimelineText(educationItem, locale, "title")
    : null;

  const translation =
    profile?.translations?.find((t) => t.locale === locale) ??
    profile?.translations?.find((t) => t.locale === "id") ??
    profile?.translations?.[0];

  const educationValue =
    translation?.educationText?.trim() ||
    educationTitle ||
    dict.home.stats.educationValue;
  const educationShortValue =
    translation?.educationTextShort?.trim() || educationValue;

  // JP pakai counter "件" (project) / "年" (tahun); locale lain pakai "+".
  const formatStatValue = (n: number, unit: string) =>
    isJp ? `${n}${unit}以上` : `${n}+`;

  const stats: {
    label: string;
    shortLabel?: string;
    value: string;
    shortValue?: string;
    valueClass?: string;
    icon: LucideIcon;
  }[] = [
    {
      label: dict.home.stats.projects,
      value:
        statValues?.projects !== undefined
          ? formatStatValue(statValues.projects, "件")
          : dict.home.stats.projectsValue,
      icon: CodeXml,
    },
    {
      label: dict.home.stats.experience,
      shortLabel: dict.home.stats.experienceShort,
      value:
        statValues?.experience !== undefined
          ? formatStatValue(statValues.experience, "年")
          : dict.home.stats.experienceValue,
      icon: CalendarDays,
    },
    {
      label: dict.home.stats.education,
      value: educationValue,
      shortValue: educationShortValue,
      valueClass: "text-[13px]",
      icon: GraduationCap,
    },
  ];

  const hero = {
    available: translation?.availableText ?? dict.hero.available,
    greeting: translation?.greeting ?? dict.hero.greeting,
    name: (translation?.firstName ?? dict.hero.name).trim(),
    lastName: (translation?.lastName ?? dict.hero.lastName).replace(/^[\s・]+/, ""),
    lastGreeting: translation?.nameSuffix ?? dict.hero.lastGreeting,
    tagline: translation?.tagline ?? dict.hero.tagline,
    description: translation?.description ?? dict.hero.description,
  };

  const nameSeparator = isJp ? "・" : " ";

  const isAvailable = profile?.isAvailable ?? true;

  const floatingChips = profile?.highlightedSkills?.length
    ? profile.highlightedSkills
    : ["Next JS", "Laravel", "PostgreSQL", "Prisma ORM"];

  const socials = profile?.socials?.length
    ? profile.socials.map((s) => ({
      label: s.platform,                                    // untuk aria-label
      href: s.url,
      icon: socialIcons[(s.iconKey ?? s.platform).toLowerCase()] ?? Globe,
    }))
    : [
      // fallback hardcoded yang sudah ada
      { label: "GitHub", href: "https://github.com/username-kamu", icon: Github },
      { label: "LinkedIn", href: "https://linkedin.com/in/username-kamu", icon: Linkedin },
      { label: "Instagram", href: "https://instagram.com/username-kamu", icon: Instagram },
      { label: "TikTok", href: "https://tiktok.com/@username-kamu", icon: Tiktok },
    ];

  const [resumeOpen, setResumeOpen] = useState(false);
  const resumeUrl = profile?.resumeUrl || null;


  return (
    <BackgroundFX>
      <script dangerouslySetInnerHTML={{ __html: laptopPreloadScript }} />
      <div className="md:hidden">
        <ShiningStars />
        <ShootingStars />
      </div>
      <div className="space-y-10 md:space-y-16">
        {/* ===== HERO ===== */}
        <section className="relative flex items-center gap-5 !mb-5 md:grid md:grid-cols-[1.15fr_0.85fr] md:items-center md:gap-12">
          <div className="min-w-0 flex-1 space-y-2 md:space-y-4">
            {isAvailable && (
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-500/30 bg-slate-500/10 px-3 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-slate-500" />
                {hero.available}
                <span aria-hidden="true">🇮🇩</span>
              </div>
            )}
            <h1
              key={locale}
              className="animate-in fade-in slide-in-from-bottom-1 text-2xl font-bold leading-tight md:text-6xl md:font-extrabold md:leading-[1.05] md:tracking-tight"
            >
              <span className="mb-1 block animate-pulse text-sm font-normal text-slate-500 transition-colors duration-300 dark:text-mist md:text-base">
                {hero.greeting}
              </span>
              {hero.name}
              <Typewriter
                component="span"
                options={{
                  strings: [
                    `<span class="text-brand dark:text-brand-soft">${escapeHtml(`${nameSeparator}${hero.lastName}`)}</span>`,
                    escapeHtml(hero.lastGreeting),
                  ],
                  autoStart: true,
                  loop: true,
                  delay: 50,
                  deleteSpeed: 60,
                  pauseFor: 1500,
                  cursor: "|",
                }}
              />
            </h1>
            <p className="inline-block border-b-2 border-brand dark:border-brand pb-1 text-xs font-medium text-slate-700 transition-colors duration-300 dark:text-mist md:text-sm">
              {hero.tagline}
            </p>
            <p className="max-w-xl pt-1 text-xs leading-relaxed text-slate-500 transition-colors duration-300 dark:text-mist md:text-base">
              {hero.description}
            </p>
          </div>

          {/* Foto profil */}
          <div className="relative mx-auto h-28 w-28 shrink-0 md:h-80 md:w-80">
            <div className="hidden md:block">
              <ShiningStars />
              <ShootingStars />
            </div>
            <div className="absolute inset-0 rounded-full bg-brand/30 blur-3xl" />
            <div className="absolute -inset-4 rounded-full border border-dashed border-brand/40 md:-inset-6" />
            <div className="relative h-full w-full rounded-full border-2 border-brand/60 p-1.5 shadow-[0_0_40px_rgba(124,93,250,0.35)] dark:border-brand-soft/50 md:p-2">
              <Image
                src={profile?.avatarUrl || "/testing/profile.jpg"}
                alt={`${hero.name} ${hero.lastName}`}
                fill
                className="rounded-full object-cover"
                sizes="(max-width: 768px) 160px, 200px"
                priority
              />
            </div>

            {/* Chip melayang — desktop only */}
            {floatingChips.map((label, i) => (
              <div
                key={label}
                className={`absolute hidden rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-md dark:border-line dark:bg-surface-2 dark:text-mist md:block ${chipSlots[i % chipSlots.length]}`}
              >
                {label}
              </div>
            ))}
          </div>
        </section>

        {/* ===== SOCIAL MEDIA ===== */}
        <section className="flex items-center gap-3 !mb-5 md:justify-start">
          {socials.map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 text-slate-600 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand hover:text-brand dark:border-line dark:bg-surface-2 dark:text-mist dark:hover:border-brand dark:hover:text-brand-soft"
            >
              <Icon size={18} />
            </a>
          ))}
        </section>

        {/* CTA — Desktop only */}
        <section className="hidden gap-3 pt-3 md:flex !mb-5">
          <Link
            href="/projects"
            className="group inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand/30 transition-colors hover:bg-brand-soft"
          >
            {dict.hero.viewProjects}
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-line dark:text-mist dark:hover:bg-white/5"
          >
            <Send size={16} />
            {dict.hero.contactMe}
          </Link>
          {resumeUrl ? (
            <a
              href={resumeUrl}
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-line dark:text-mist dark:hover:bg-white/5"
            >
              <Download size={16} />
              {dict.hero.downloadCv}
            </a>
          ) : (
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-line dark:text-mist dark:hover:bg-white/5"
            >
              <Download size={16} />
              {dict.hero.downloadCv}
            </button>
          )}
        </section>

        {/* ===== STATS ===== */}
        <section className="grid grid-cols-3 gap-3 md:gap-4 !mb-5">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div
                key={i}
                className="flex h-full flex-col justify-center rounded-2xl border border-slate-200 bg-white px-2 py-3 shadow-sm transition-colors dark:border-line dark:bg-surface md:p-5"
              >
                {/* ===== Versi MOBILE ===== */}
                <div className="md:hidden">
                  <div className="flex items-center">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center text-brand dark:text-brand-soft">
                      <Icon className="h-4 w-4" />
                    </div>
                    <p
                      key={locale}
                      title={stat.shortValue ?? stat.value}
                      className={`animate-in fade-in whitespace-nowrap font-extrabold text-slate-900 duration-300 dark:text-slate-100 ${stat.valueClass ?? (isJp ? "text-xs" : "text-sm")}`}
                    >
                      {stat.shortValue ?? stat.value}
                    </p>
                  </div>
                  <p className="ml-2 text-[10px] leading-tight text-slate-500 dark:text-mist">
                    {stat.shortLabel ?? stat.label}
                  </p>
                </div>

                {/* ===== Versi DESKTOP ===== */}
                <div className="hidden items-center gap-4 md:flex">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center text-brand dark:text-brand-soft">
                    <Icon className="h-10 w-10" />
                  </div>
                  <div className="min-w-0">
                    <p
                      key={locale}
                      title={stat.value}
                      className={`animate-in fade-in whitespace-nowrap font-extrabold text-slate-900 duration-300 dark:text-slate-100 ${isJp ? "text-xl" : "text-2xl"}`}
                    >
                      {stat.value}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-mist">{stat.label}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* CTA - Mobile */}
        <section className="grid grid-cols-3 gap-2 !mb-5 md:hidden">
          <Link
            href="/projects"
            className="group inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-brand px-2 py-2 text-[11px] font-semibold leading-none text-white shadow-lg shadow-brand/30 transition-colors hover:bg-brand-soft"
          >
            <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
            {dict.hero.viewProjectsShort}
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-slate-300 px-2 py-2 text-[11px] font-semibold leading-none text-slate-700 transition-colors hover:bg-slate-100 dark:border-line dark:text-mist dark:hover:bg-surface"
          >
            <Send size={13} />
            {dict.hero.contactMeShort}
          </Link>
          <button
            type="button"
            onClick={() => setResumeOpen(true)}
            className="btn-grid inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-slate-300 px-2 py-2 text-[11px] font-semibold leading-none text-slate-700 shadow-sm transition-all hover:border-brand hover:text-brand dark:border-line dark:text-mist"
          >
            <Download size={13} />
            {dict.hero.downloadCvShort}
          </button>
        </section>

        {/* Section Cards — masonry abstrak */}
        <section className="gap-4 md:columns-2 md:gap-6">
          {/* Karir */}
          <div className="mb-4 break-inside-avoid md:mb-6">
            <TimelineCard
              title={dict.home.careerTitle}
              icon={<Briefcase className="h-5 w-5" />}
              items={getTimelinePreviewItems(timelineItems, "career", locale, 2, dict.home.career)}
            />
          </div>

          {/* Pendidikan */}
          <div className="mb-4 break-inside-avoid md:mb-6">
            <TimelineCard
              title={dict.home.educationTitle}
              icon={<GraduationCap className="h-5 w-5" />}
              items={getTimelinePreviewItems(timelineItems, "education", locale, 2, dict.home.education)}
            />
          </div>

          {/* About Me */}
          <div className="mb-4 break-inside-avoid md:mb-6">
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors dark:border-line dark:bg-surface md:p-6">
              <Image src="/images/light/bg-laptop-light.png" alt="" fill className="object-cover dark:hidden" sizes="400px" />
              <Image src="/images/dark/bg-laptop-dark.png" alt="" fill className="hidden object-cover dark:block" sizes="400px" />
              <div className="relative z-10 max-w-[65%]">
                <div className="flex items-center gap-2.5">
                  <span className="text-brand dark:text-brand-soft"><UserRound /></span>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    {dict.home.aboutTitle}
                  </h2>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-mist md:text-sm">
                  {translation?.aboutText ?? dict.home.aboutText}
                </p>
                <Link
                  href="/about"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand transition-colors hover:text-brand-soft dark:text-brand-soft dark:hover:text-brand"
                >
                  {dict.home.learnMore} <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>

          {/* Skills — di bawah About dalam urutan DOM */}
          <div className="mb-4 break-inside-avoid md:mb-6">
            <SkillsCard skills={skills} />
          </div>
        </section>
      </div>

      <Sheet open={resumeOpen} onOpenChange={setResumeOpen}>
        <SheetContent side="right" className="data-[side=right]:inset-x-0 data-[side=right]:inset-y-6 data-[side=right]:mx-auto data-[side=right]:h-auto data-[side=right]:w-[92vw] data-[side=right]:max-w-4xl data-[side=right]:rounded-2xl">
          <SheetHeader className="border-b p-4">
            {/* <SheetTitle className="flex items-center justify-between">
              <span>{dict.hero.downloadCv}</span>
              <a
                href={resumeUrl}
                download
                className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white"
              >
                <Download size={14} />
                Download
              </a>
            </SheetTitle> */}
          </SheetHeader>
          {resumeUrl ? (
            <iframe src={resumeUrl} className="min-h-0 flex-1" title="Resume preview" />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-slate-400 dark:border-line dark:bg-surface-2 dark:text-mist">
                <FileText className="h-7 w-7" />
              </div>
              <p className="text-sm font-semibold text-slate-700 dark:text-white">
                {dict.hero.resumeEmptyTitle}
              </p>
              <p className="max-w-sm text-xs leading-relaxed text-slate-500 dark:text-mist">
                {dict.hero.resumeEmptyText}
              </p>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </BackgroundFX>
  );
}
