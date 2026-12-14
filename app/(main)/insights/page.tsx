import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import InsightsContent from "@/components/insights/InsightsContent";
import { getCreatorInsights } from "@/lib/tiktok/client";
import { pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";

export const metadata = pageMetadata.insights;

function InsightsFallback() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-8">
      <div className="space-y-2">
        <Skeleton className="h-6 w-32 rounded-full" />
        <Skeleton className="h-9 w-44" />
        <Skeleton className="h-4 w-80" />
      </div>
      <Skeleton className="h-72 rounded-2xl" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <Skeleton className="h-32 rounded-2xl" />
        <Skeleton className="h-32 rounded-2xl" />
        <Skeleton className="h-32 rounded-2xl" />
      </div>
    </div>
  );
}

async function InsightsLoader() {
  const data = await getCreatorInsights();
  return <InsightsContent data={data} />;
}

export default function InsightsPage() {
  notFound();
  return (
    <Suspense fallback={<InsightsFallback />}>
      <InsightsLoader />
    </Suspense>
  );
}
