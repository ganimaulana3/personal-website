import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import DetailContent from "@/components/about/journey/detail-journey/DetailContent";
import { getTimelineCategories, getTimelineItems } from "@/lib/timeline-server";
import { pageMetadata } from "@/lib/seo";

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

  // Format: ?id=<cuid>
  const id = firstParam(params.id);
  const item = id ? (items.find((i) => i.id === id) ?? null) : null;

  const category = item
    ? (categories.find((c) => c.slug === item.type) ?? null)
    : null;

  return <DetailContent item={item} category={category} />;
}
