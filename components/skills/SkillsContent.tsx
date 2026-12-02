"use client";

import { useState, type ComponentType, type SVGProps } from "react";
import {
  Code2,
  LayoutGrid,
  MoreHorizontal,
  PenTool,
  Rocket,
  Star,
  Wrench,
} from "lucide-react";
import BackgroundFX from "./BackgroundFX";
import {
  Axios,
  Bootstrap,
  CodeIgniter,
  Figma,
  Flutter,
  Git,
  GitHubMark,
  Java,
  JavaScript,
  Laravel,
  MySQL,
  Nextjs,
  PHP,
  Postman,
  Python,
  ReactIcon,
  Tailwind,
  TypeScript,
  VSCode,
  Vuejs,
} from "./SkillIcons";

type CategoryId = "all" | "programming" | "tools" | "design" | "others";

interface CategoryItem {
  id: CategoryId;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

interface SkillItem {
  name: string;
  icon: ComponentType<SVGProps<SVGSVGElement> & { size?: number | string }>;
  level: number;
  category: Exclude<CategoryId, "all">;
}

interface SkillGroup {
  id: string;
  title: string;
  badge: string;
  items: SkillItem[];
}

const CATEGORIES: CategoryItem[] = [
  { id: "all", label: "All", icon: LayoutGrid },
  { id: "programming", label: "Programming", icon: Code2 },
  { id: "tools", label: "Tools", icon: Wrench },
  { id: "design", label: "Design", icon: PenTool },
  { id: "others", label: "Others", icon: MoreHorizontal },
];

const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "technical",
    title: "Technical Skills",
    badge: "20+ Skills",
    items: [
      { name: "PHP", icon: PHP, level: 88, category: "programming" },
      { name: "JavaScript", icon: JavaScript, level: 90, category: "programming" },
      { name: "TypeScript", icon: TypeScript, level: 85, category: "programming" },
      { name: "Java", icon: Java, level: 72, category: "programming" },
      { name: "Python", icon: Python, level: 78, category: "programming" },
      { name: "Laravel", icon: Laravel, level: 90, category: "programming" },
      { name: "CodeIgniter", icon: CodeIgniter, level: 80, category: "programming" },
      { name: "Next.js", icon: Nextjs, level: 88, category: "programming" },
      { name: "Vue.js", icon: Vuejs, level: 75, category: "programming" },
      { name: "Flutter", icon: Flutter, level: 70, category: "programming" },
    ],
  },
  {
    id: "framework",
    title: "Framework & Library",
    badge: "6+ Skills",
    items: [
      { name: "React", icon: ReactIcon, level: 88, category: "programming" },
      { name: "Tailwind CSS", icon: Tailwind, level: 92, category: "design" },
      { name: "Bootstrap", icon: Bootstrap, level: 85, category: "design" },
      { name: "MySQL", icon: MySQL, level: 85, category: "others" },
      { name: "Axios", icon: Axios, level: 82, category: "programming" },
    ],
  },
  {
    id: "tools",
    title: "Tools & Others",
    badge: "10+ Skills",
    items: [
      { name: "Git", icon: Git, level: 88, category: "tools" },
      { name: "GitHub", icon: GitHubMark, level: 90, category: "tools" },
      { name: "VS Code", icon: VSCode, level: 95, category: "tools" },
      { name: "Figma", icon: Figma, level: 82, category: "design" },
      { name: "Postman", icon: Postman, level: 85, category: "tools" },
    ],
  },
];

const PROFICIENCY_BREAKDOWN = [
  {
    label: "Advanced",
    range: "(70–100%)",
    percent: "45%",
    dotClass: "bg-brand-soft shadow-[0_0_8px_rgba(142,117,255,0.8)]",
  },
  {
    label: "Intermediate",
    range: "(40–69%)",
    percent: "40%",
    dotClass: "bg-brand",
  },
  {
    label: "Basic",
    range: "(1–39%)",
    percent: "15%",
    dotClass: "bg-slate-400 dark:bg-mist/50",
  },
];

const OVERALL_PROFICIENCY = 85;
const RING_RADIUS = 44;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const RING_OFFSET =
  RING_CIRCUMFERENCE - (OVERALL_PROFICIENCY / 100) * RING_CIRCUMFERENCE;

export default function SkillsContent() {
  const [activeCategory, setActiveCategory] = useState<CategoryId>("all");

  const visibleGroups = SKILL_GROUPS.map((group) => ({
    ...group,
    items:
      activeCategory === "all"
        ? group.items
        : group.items.filter((item) => item.category === activeCategory),
  })).filter((group) => group.items.length > 0);

  return (
    <BackgroundFX>
      <div className="relative z-10 mx-auto max-w-6xl space-y-6 md:space-y-8">
        {/* Hero Section */}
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
                My Skills
              </h2>
            </div>

            <h1 className="text-3xl font-bold leading-tight text-slate-900 transition-colors dark:text-white sm:text-4xl md:text-6xl md:font-extrabold md:leading-[1.05] md:tracking-tight">
              Ski
              <span className="bg-gradient-to-r from-brand to-brand-soft bg-clip-text text-transparent">
                lls
              </span>
            </h1>

            <p className="text-xs leading-relaxed text-slate-500 transition-colors dark:text-mist md:text-base">
              A set of skills I&apos;ve developed through study, projects, and
              real-world experience.
            </p>
          </div>
        </section>

        {/* Category Filter Tabs */}
        <section>
          <div
            role="tablist"
            aria-label="Filter skill categories"
            className="flex items-center gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-3"
          >
            {CATEGORIES.map((category) => {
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

        {/* Skill Groups */}
        <div className="space-y-6 md:space-y-8">
          {visibleGroups.map((group) => (
            <section key={group.id} className="space-y-3.5">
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
                  {activeCategory === "all"
                    ? group.badge
                    : `${group.items.length} Skills`}
                </span>
              </div>

              {/* Skill Cards Grid */}
              <div className="grid grid-cols-3 gap-2.5 min-[420px]:grid-cols-4 sm:grid-cols-5 sm:gap-3 md:gap-4">
                {group.items.map((skill) => {
                  const Icon = skill.icon;
                  return (
                    <div
                      key={skill.name}
                      title={`${skill.name} — ${skill.level}%`}
                      className="group relative flex flex-col items-center justify-between gap-2.5 overflow-hidden rounded-xl border border-slate-200/90 bg-white/85 px-2.5 py-3 shadow-sm backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-[0_6px_20px_rgba(124,93,250,0.12)] dark:border-line dark:bg-surface/90 dark:hover:border-brand-soft/60 dark:hover:shadow-[0_6px_20px_rgba(124,93,250,0.18)] sm:px-3 sm:py-4"
                    >
                      {/* Subtle top sheen on hover */}
                      <div
                        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-soft/0 to-transparent transition-opacity duration-200 group-hover:via-brand-soft/50"
                        aria-hidden="true"
                      />

                      <div className="flex h-9 w-9 items-center justify-center transition-transform duration-200 group-hover:scale-110 sm:h-10 sm:w-10">
                        <Icon className="h-7 w-7 text-slate-800 dark:text-white sm:h-8 sm:w-8" />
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
          ))}
        </div>

        {/* Skill Proficiency Overview Card */}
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
              Skill Proficiency Overview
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
                    aria-label={`${OVERALL_PROFICIENCY}% Overall Proficiency`}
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
                      strokeDashoffset={RING_OFFSET}
                    />
                  </svg>

                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-xl">
                      {OVERALL_PROFICIENCY}%
                    </span>
                    <span className="max-w-[64px] text-[9px] font-medium leading-tight text-slate-500 dark:text-mist">
                      Overall Proficiency
                    </span>
                  </div>
                </div>
              </div>

              {/* Breakdown List */}
              <div className="w-full space-y-2.5 sm:min-w-[200px]">
                {PROFICIENCY_BREAKDOWN.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-4 text-xs sm:text-sm"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${item.dotClass}`}
                        aria-hidden="true"
                      />
                      <div className="flex flex-col leading-tight sm:flex-row sm:items-baseline sm:gap-1.5">
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          {item.label}
                        </span>
                        <span className="text-[11px] text-slate-400 dark:text-mist/80">
                          {item.range}
                        </span>
                      </div>
                    </div>
                    <span className="font-semibold text-slate-800 dark:text-white">
                      {item.percent}
                    </span>
                  </div>
                ))}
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
                Always Learning
              </h4>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-mist sm:text-xs">
                Continuously improving my skills to build better solutions.
              </p>
            </div>
          </div>
        </section>
      </div>
    </BackgroundFX>
  );
}
