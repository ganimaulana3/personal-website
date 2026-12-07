import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import AssetsContent from "@/components/assets/AssetsContent";
import { getAssets } from "@/lib/assets-server";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata.assets;

function AssetsFallback() {
  return (
    <div className="mx-auto flex w-full flex-col gap-6 pb-6 pt-4">
      <div className="flex flex-col items-center gap-3 text-center">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-72" />
      </div>
      <Skeleton className="h-10 w-full rounded-xl" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-56 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

async function AssetsLoader() {
  const assets = await getAssets();
  return <AssetsContent assets={assets} />;
}

export default function Assets() {
  return (
    <Suspense fallback={<AssetsFallback />}>
      <AssetsLoader />
    </Suspense>
  );
}
