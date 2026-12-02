"use client";

import Link from "next/link";
import { ChevronRight, CircleHelp, Star } from "lucide-react";
import { useI18n } from "./global/I18nProvider";
import { getSkillIcon } from "./skills/skillIconRegistry";
import type { SkillData } from "@/lib/skills";

export default function SkillsCard({ skills }: { skills?: SkillData[] }) {
  const { dict } = useI18n();

  const items = (skills ?? [])
    .filter((s) => s.isFeatured)
    .slice(0, 8)
    .map((s) => ({ name: s.name, iconKey: s.iconKey }));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-line dark:bg-surface md:p-6">
      {/* Header */}
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Star className="h-4 w-4 fill-brand text-brand dark:text-brand-soft" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {dict.home.skillsTitle}
          </h2>
        </div>
        <Link
          href="/skills"
          className="flex items-center gap-1 text-xs text-slate-500 transition-colors hover:text-brand dark:text-mist dark:hover:text-brand-soft"
        >
          {dict.common.viewAll} <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Grid badge — 2 kolom mobile, 4 kolom desktop (2 baris x 4) */}
      {items.length === 0 ? (
        <p className="text-xs text-slate-400 dark:text-mist/70">
          No featured skills yet.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:gap-3">
          {items.map(({ name, iconKey }) => {
            const Icon = getSkillIcon(iconKey) ?? CircleHelp;
            return (
              <div
                key={name}
                className="flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-brand/50 hover:text-brand dark:border-line dark:bg-surface-2 dark:text-mist dark:hover:text-brand-soft"
              >
                <Icon size={16} className="shrink-0 text-brand dark:text-brand-soft" />
                <span className="truncate">{name}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
