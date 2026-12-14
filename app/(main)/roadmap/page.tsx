import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import RoadmapContent from "@/components/roadmap/RoadmapContent";
import { getPublishedArticles } from "@/lib/articles-server";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata.roadmap;

function RoadmapFallback() {
  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>
      <div className="space-y-5">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-48 w-full rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

async function RoadmapLoader() {
  const articles = await getPublishedArticles();
  return <RoadmapContent articles={articles} />;
}

export default function RoadmapPage() {
  return (
    <Suspense fallback={<RoadmapFallback />}>
      <RoadmapLoader />
    </Suspense>
  );
}
