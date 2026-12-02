import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { toTimelineItemData } from "@/lib/timeline";
import { Skeleton } from "@/components/ui/skeleton";
import { TimelineManager } from "@/components/admin/timeline/TimelineManager";

async function TimelineLoader() {
  await connection();

  const items = await prisma.timelineItem.findMany({
    include: { translations: true },
  });

  return <TimelineManager initialItems={items.map(toTimelineItemData)} />;
}

function TimelineSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-8 w-28" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[400px_minmax(0,1fr)]">
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
        <Skeleton className="h-128 rounded-xl" />
      </div>
    </div>
  );
}

export default function TimelinePage() {
  return (
    <Suspense fallback={<TimelineSkeleton />}>
      <TimelineLoader />
    </Suspense>
  );
}
