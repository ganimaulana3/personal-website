"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useI18n } from "@/components/global/I18nProvider";
import type { RoadmapGroup } from "@/lib/roadmap";
import LevelSection from "./LevelSection";

export default function LevelDetailContent({
  group,
}: {
  group: RoadmapGroup;
}) {
  const { dict } = useI18n();

  return (
    <div className="space-y-6">
      <Link
        href="/roadmap"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition-colors hover:text-brand-deep dark:text-mist dark:hover:text-brand-soft"
      >
        <ArrowLeft className="h-4 w-4" />
        {dict.roadmap.allLevels}
      </Link>
      <LevelSection group={group} />
    </div>
  );
}
