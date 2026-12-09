import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import DetailContent from "@/components/about/journey/detail-journey/DetailContent";
import { getTimelineCategories, getTimelineItems } from "@/lib/timeline-server";
import { pageMetadata } from "@/lib/seo";
import type { TimelineItemData } from "@/lib/timeline";

export const metadata = pageMetadata.journeyDetail;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default function DetailJourney({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-8 w-40 rounded-full" />
          <Skeleton className="h-9 w-3/4 sm:h-12" />
          <div className="flex gap-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      }
    >
      <DetailJourneyContent searchParams={searchParams} />
    </Suspense>
  );
}

async function DetailJourneyContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const [items, categories] = await Promise.all([
    getTimelineItems(),
    getTimelineCategories(),
  ]);

  // Format baru: ?id=<cuid>
  const id = firstParam(params.id);
  let item: TimelineItemData | null = id
    ? (items.find((i) => i.id === id) ?? null)
    : null;

  // Format lama: ?tab=experience|education&item=<index> (index per tipe)
  if (!item) {
    const tab = firstParam(params.tab);
    const indexParam = firstParam(params.item);
    const index = indexParam ? Number.parseInt(indexParam, 10) : NaN;
    if ((tab === "experience" || tab === "education") && Number.isInteger(index)) {
      const type = tab === "education" ? "education" : "career";
      const list = items.filter((i) => i.type === type);
      item = list[index] ?? null;
    }
  }

  const category = item
    ? (categories.find((c) => c.slug === item.type) ?? null)
    : null;

  return <DetailContent item={item} category={category} />;
}
