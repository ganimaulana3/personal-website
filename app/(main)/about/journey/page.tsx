import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import JourneyContent from "@/components/about/journey/JourneyContent";
import { getTimelineCategories, getTimelineItems } from "@/lib/timeline-server";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata.journey;

function JourneyFallback() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 md:space-y-8">
      <div className="flex max-w-[235px] flex-col space-y-2 sm:max-w-md md:max-w-xl">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-9 w-3/4 sm:h-12" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
      <div className="flex gap-3">
        <Skeleton className="h-10 w-28 rounded-full" />
        <Skeleton className="h-10 w-32 rounded-full" />
      </div>
      <div className="ml-2 space-y-4 border-l-2 border-brand/30 pl-5">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        ))}
      </div>
    </div>
  );
}

async function JourneyLoader() {
  const [items, categories] = await Promise.all([
    getTimelineItems(),
    getTimelineCategories(),
  ]);
  return <JourneyContent items={items} categories={categories} />;
}

export default function Journey() {
  return (
    <Suspense fallback={<JourneyFallback />}>
      <JourneyLoader />
    </Suspense>
  );
}
