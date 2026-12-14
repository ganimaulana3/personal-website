import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import LevelDetailContent from "@/components/roadmap/LevelDetailContent";
import { getPublishedArticles } from "@/lib/articles-server";
import { getRoadmapLevel, groupRoadmapArticles } from "@/lib/roadmap";
import { createPageMetadata, SITE_DESCRIPTION } from "@/lib/seo";

export function generateStaticParams() {
  return [1, 2, 3, 4, 5, 6, 7].map((level) => ({ level: String(level) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ level: string }>;
}): Promise<Metadata> {
  const { level } = await params;
  const levelDef = getRoadmapLevel(level);
  if (!levelDef) {
    return createPageMetadata("Roadmap", SITE_DESCRIPTION);
  }
  return createPageMetadata(levelDef.title.id, levelDef.description.id);
}

function LevelDetailSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-5 w-32" />
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-line dark:bg-surface">
        <div className="flex items-center gap-4 border-b border-slate-100 px-5 py-4 dark:border-line/60">
          <Skeleton className="h-11 w-11 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-3 w-72" />
          </div>
        </div>
        <div className="space-y-1 p-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

async function LevelLoader({ level }: { level: string }) {
  const levelDef = getRoadmapLevel(level);
  if (!levelDef) notFound();

  const articles = await getPublishedArticles();
  const group = groupRoadmapArticles(articles).find(
    (g) => g.level.level === levelDef.level
  );
  if (!group) notFound();

  return <LevelDetailContent group={group} />;
}

export default function RoadmapLevelPage({
  params,
}: {
  params: Promise<{ level: string }>;
}) {
  return (
    <Suspense fallback={<LevelDetailSkeleton />}>
      {params.then(({ level }) => <LevelLoader level={level} />)}
    </Suspense>
  );
}
