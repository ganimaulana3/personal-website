"use client";

import { useState, type ComponentType } from "react";
import {
  CircleHelp,
  LayoutGrid,
  Rocket,
  Star,
} from "lucide-react";
import { useI18n } from "@/components/global/I18nProvider";
import { BlurFade } from "@/components/magicui/blur-fade";
import BackgroundFX from "@/components/fx/BackgroundFX";
import { getLucideIcon } from "./lucideIconRegistry";
import {
  getSkillIcon,
  type SkillIconComponent,
} from "./skillIconRegistry";
import {
  resolveSkillCategoryLabel,
  resolveSkillGroupTitle,
  type SkillData,
  type SkillsPageData,
} from "@/lib/skills";

interface ViewSkill {
  key: string;
  name: string;
  icon: SkillIconComponent;
  level: number;
  categorySlug: string | null;
}

interface ViewGroup {
  id: string;
  title: string;
  items: ViewSkill[];
}

interface ViewCategory {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

// ---------- Fallback icon ----------
// Dipakai saat skill.iconKey tidak dikenal di registry icon.

const FALLBACK_ICON = CircleHelp as unknown as SkillIconComponent;

// ---------- Proficiency overview ----------

const PROFICIENCY_BANDS = [
  {
    levelKey: "advanced",
    range: "(70–100%)",
    dotClass: "bg-brand-soft shadow-[0_0_8px_rgba(142,117,255,0.8)]",
    match: (level: number) => level >= 70,
  },
  {
    levelKey: "intermediate",
    range: "(40–69%)",
    dotClass: "bg-brand",
    match: (level: number) => level >= 40 && level < 70,
  },
  {
    levelKey: "basic",
    range: "(1–39%)",
    dotClass: "bg-slate-400 dark:bg-mist/50",
    match: (level: number) => level > 0 && level < 40,
  },
] as const;

const RING_RADIUS = 44;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function toViewSkill(skill: SkillData): ViewSkill {
  return {
    key: skill.id,
    name: skill.name,
    icon: getSkillIcon(skill.iconKey) ?? FALLBACK_ICON,
    level: skill.level,
    categorySlug: skill.category?.slug ?? null,
  };
}

export default function SkillsContent({ data }: { data?: SkillsPageData }) {
  const { dict, locale } = useI18n();
  const [activeCategory, setActiveCategory] = useState("all");

  const mainTitle = dict.skills.subTitle;
  const titleAccentIndex = mainTitle.lastIndexOf(" ");
  const titleStart =
    titleAccentIndex > 0 ? mainTitle.slice(0, titleAccentIndex + 1) : "";
  const titleAccent =
    titleAccentIndex > 0 ? mainTitle.slice(titleAccentIndex + 1) : mainTitle;

  const categories: ViewCategory[] = [
    { id: "all", label: "All", icon: LayoutGrid },
    ...(data?.categories ?? [])
      .filter((c) => c.slug !== "all")
      .map((c) => ({
        id: c.slug,
        label: resolveSkillCategoryLabel(c, locale),
        icon: (getLucideIcon(c.iconKey) ?? LayoutGrid) as ComponentType<{
          className?: string;
        }>,
      })),
  ];

  const groups: ViewGroup[] = (data?.groups ?? []).map((group) => ({
    id: group.slug,
    title: resolveSkillGroupTitle(group, locale),
    items: group.items.map(toViewSkill),
  }));

  const visibleGroups = groups
    .map((group) => ({
      ...group,
      items:
        activeCategory === "all"
          ? group.items
          : group.items.filter((item) => item.categorySlug === activeCategory),
    }))
    .filter((group) => group.items.length > 0);

  // Statistik diambil dari semua skill aktif (bukan hanya yang sedang terfilter).
  const proficiencySkills = data?.skills ?? [];
  const totalSkills = proficiencySkills.length;
  const overallProficiency = totalSkills
    ? Math.round(
        proficiencySkills.reduce((sum, s) => sum + s.level, 0) / totalSkills
      )
    : 0;
  const ringOffset =
    RING_CIRCUMFERENCE - (overallProficiency / 100) * RING_CIRCUMFERENCE;

  return (
    <BackgroundFX scene="skills">
      <div className="relative z-10 mx-auto max-w-6xl space-y-6 md:space-y-8">
        {/* Hero Section */}
        <BlurFade delay={0}>
        <section className="relative">
          <div className="flex max-w-[235px] flex-col space-y-1.5 sm:max-w-md md:max-w-xl md:space-y-2.5">
            <div className="flex items-center gap-2">
              <span
                className="select-none text-base font-black tracking-tighter text-brand transition-colors duration-300 dark:text-brand-soft"
                aria-hidden="true"
              >
                {"//"}
              </span>
              <h2 className="text-xs font-semibold tracking-wide text-slate-600 transition-colors duration-300 dark:text-mist sm:text-sm">
                {dict.skills.mainTitle}
              </h2>
            </div>

            <h1 className="text-3xl font-bold leading-tight text-slate-900 transition-colors dark:text-white sm:text-4xl md:text-6xl md:font-extrabold md:leading-[1.05] md:tracking-tight">
              {titleStart}
              <span className="bg-gradient-to-r from-brand to-brand-soft bg-clip-text text-transparent">
                {titleAccent}
              </span>
            </h1>

            <p className="text-xs leading-relaxed text-slate-500 transition-colors dark:text-mist md:text-base">
              {dict.skills.description}
            </p>
          </div>
        </section>
        </BlurFade>

        {/* Category Filter Tabs — hanya jika ada kategori selain "All" */}
        {groups.length > 0 && categories.length > 1 && (
        <BlurFade delay={0.08}>
        <section>
          <div
            role="tablist"
            aria-label="Filter skill categories"
            className="flex items-center gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-3"
          >
            {categories.map((category) => {
              const Icon = category.icon;
              const isActive = activeCategory === category.id;

              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category.id)}
                  className={`group flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition-all duration-200 sm:px-4 sm:py-2 sm:text-sm ${
                    isActive
                      ? "border-brand/50 bg-gradient-to-r from-brand to-brand-soft text-white shadow-[0_0_20px_rgba(124,93,250,0.45)]"
                      : "border-slate-200 bg-white/80 text-slate-600 backdrop-blur-md hover:border-brand/50 hover:bg-slate-50 hover:text-brand dark:border-line dark:bg-surface-2/80 dark:text-mist dark:hover:bg-surface-2 dark:hover:text-white"
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 transition-colors duration-200 sm:h-4 sm:w-4 ${
                      isActive
                        ? "text-white"
                        : "text-brand dark:text-brand-soft group-hover:text-brand dark:group-hover:text-white"
                    }`}
                  />
                  <span>{category.label}</span>
                </button>
              );
            })}
          </div>
        </section>
        </BlurFade>
        )}

        {/* Skill Groups */}
        {groups.length === 0 ? (
          <BlurFade delay={0.15}>
          <section>
            <p className="rounded-2xl border border-dashed border-slate-200 px-5 py-10 text-center text-sm text-slate-500 dark:border-line dark:text-mist">
              No skills published yet.
            </p>
          </section>
          </BlurFade>
        ) : visibleGroups.length === 0 ? (
          <BlurFade delay={0.15}>
          <section>
            <p className="rounded-2xl border border-dashed border-slate-200 px-5 py-10 text-center text-sm text-slate-500 dark:border-line dark:text-mist">
              No skills in this category.
            </p>
          </section>
          </BlurFade>
        ) : (
        <div className="space-y-6 md:space-y-8">
          {visibleGroups.map((group, groupIndex) => (
            <BlurFade key={group.id} delay={0.15 + Math.min(groupIndex * 0.08, 0.3)}>
            <section className="space-y-3.5">
              {/* Group Header */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span
                    className="select-none text-sm font-black tracking-tighter text-brand dark:text-brand-soft sm:text-base"
                    aria-hidden="true"
                  >
                    {"/"}
                  </span>
                  <h3 className="text-sm font-semibold tracking-wide text-slate-800 dark:text-white sm:text-base md:text-lg">
                    {group.title}
                  </h3>
                </div>

                <span className="rounded-full border border-slate-200 bg-white/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 backdrop-blur-md dark:border-line dark:bg-surface-2/80 dark:text-mist sm:px-3 sm:py-1 sm:text-xs">
                  {group.items.length} {dict.skills.subTitle}
                </span>
              </div>

              {/* Skill Cards Grid */}
              <div className="grid grid-cols-3 gap-2.5 min-[420px]:grid-cols-4 sm:grid-cols-5 sm:gap-3 md:gap-4">
                {group.items.map((skill) => {
                  const Icon = skill.icon;
                  return (
                    <div
                      key={skill.key}
                      title={`${skill.name} — ${skill.level}%`}
                      className="group relative flex flex-col items-center justify-between gap-2.5 overflow-hidden rounded-xl border border-slate-200/90 bg-white/85 px-2.5 py-3 shadow-sm backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-[0_6px_20px_rgba(124,93,250,0.12)] dark:border-line dark:bg-surface/90 dark:hover:border-brand-soft/60 dark:hover:shadow-[0_6px_20px_rgba(124,93,250,0.18)] sm:px-3 sm:py-4"
                    >
                      {/* Subtle top sheen on hover */}
                      <div
                        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-soft/0 to-transparent transition-opacity duration-200 group-hover:via-brand-soft/50"
                        aria-hidden="true"
                      />

                      <div className="flex h-9 w-9 items-center justify-center transition-transform duration-200 group-hover:scale-110 sm:h-10 sm:w-10">
                        <Icon className="h-7 w-7 text-[28px] text-slate-800 dark:text-white sm:h-8 sm:w-8 sm:text-[32px]" />
                      </div>

                      <span className="w-full truncate text-center text-[11px] font-medium text-slate-700 dark:text-slate-200 sm:text-xs">
                        {skill.name}
                      </span>

                      {/* Bottom Proficiency Bar */}
                      <div className="h-1 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-surface-2">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-brand to-brand-soft transition-all duration-500"
                          style={{ width: `${skill.level}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
            </BlurFade>
          ))}
        </div>
        )}

        {/* Skill Proficiency Overview Card — disembunyikan jika belum ada skill */}
        {totalSkills > 0 && (
        <BlurFade delay={0.4}>
        <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white/85 p-5 shadow-lg backdrop-blur-md transition-colors duration-300 dark:border-line dark:bg-surface/90 dark:shadow-brand/5 sm:p-6 md:p-7">
          {/* Subtle top purple glow */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-soft/50 to-transparent"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -top-12 left-1/2 h-24 w-3/4 -translate-x-1/2 rounded-full bg-brand/15 blur-2xl"
            aria-hidden="true"
          />

          {/* Card Header */}
          <div className="relative mb-5 flex items-center gap-2.5">
            <Star className="h-4 w-4 fill-brand text-brand dark:fill-brand-soft dark:text-brand-soft sm:h-5 sm:w-5" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white sm:text-base md:text-lg">
              {dict.skills.cardTitle}
            </h3>
          </div>

          {/* Card Content */}
          <div className="relative grid grid-cols-1 items-center gap-5 md:grid-cols-[auto_1fr_auto] md:gap-8">
            {/* Circular Progress + Breakdown */}
            <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-6">
              {/* Donut Ring Box */}
              <div className="flex shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-line/80 dark:bg-surface-2/60">
                <div className="relative flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28">
                  <svg
                    className="h-full w-full -rotate-90"
                    viewBox="0 0 104 104"
                    aria-label={`${overallProficiency}% ${dict.skills.graphTitle}`}
                  >
                    <defs>
                      <linearGradient
                        id="proficiencyRingGradient"
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="100%"
                      >
                        <stop offset="0%" stopColor="#7C5DFA" />
                        <stop offset="100%" stopColor="#8E75FF" />
                      </linearGradient>
                    </defs>
                    <circle
                      cx="52"
                      cy="52"
                      r={RING_RADIUS}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="8"
                      className="text-slate-200 dark:text-surface"
                    />
                    <circle
                      cx="52"
                      cy="52"
                      r={RING_RADIUS}
                      fill="none"
                      stroke="url(#proficiencyRingGradient)"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={RING_CIRCUMFERENCE}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>

                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-xl">
                      {overallProficiency}%
                    </span>
                    <span className="max-w-[64px] text-[9px] font-medium leading-tight text-slate-500 dark:text-mist">
                      {dict.skills.graphTitle}
                    </span>
                  </div>
                </div>
              </div>

              {/* Breakdown List */}
              <div className="w-full space-y-2.5 sm:min-w-[200px]">
                {PROFICIENCY_BANDS.map((band) => {
                  const count = proficiencySkills.filter((s) =>
                    band.match(s.level)
                  ).length;
                  const percent = totalSkills
                    ? `${Math.round((count / totalSkills) * 100)}%`
                    : "0%";
                  return (
                    <div
                      key={band.levelKey}
                      className="flex items-center justify-between gap-4 text-xs sm:text-sm"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${band.dotClass}`}
                          aria-hidden="true"
                        />
                        <div className="flex flex-col leading-tight sm:flex-row sm:items-baseline sm:gap-1.5">
                          <span className="font-medium text-slate-700 dark:text-slate-200">
                            {dict.skills.level[band.levelKey]}
                          </span>
                          <span className="text-[11px] text-slate-400 dark:text-mist/80">
                            {band.range}
                          </span>
                        </div>
                      </div>
                      <span className="font-semibold text-slate-800 dark:text-white">
                        {percent}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Divider (desktop) */}
            <div
              className="hidden h-24 w-px bg-slate-200/80 dark:bg-line/80 md:block"
              aria-hidden="true"
            />

            {/* Always Learning Note */}
            <div className="flex flex-col items-center justify-center border-t border-slate-200/80 pt-4 text-center dark:border-line/80 md:max-w-[220px] md:border-t-0 md:pt-0">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-brand/10 text-brand dark:bg-brand/15 dark:text-brand-soft">
                <Rocket className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <h4 className="text-xs font-semibold text-slate-900 dark:text-white sm:text-sm">
                {dict.skills.titleMotivation.title}
              </h4>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-mist sm:text-xs">
                {dict.skills.titleMotivation.description}
              </p>
            </div>
          </div>
        </section>
        </BlurFade>
        )}
      </div>
    </BackgroundFX>
  );
}
