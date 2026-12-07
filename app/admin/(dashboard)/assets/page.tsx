import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { toAssetData } from "@/lib/assets";
import { Skeleton } from "@/components/ui/skeleton";
import { AssetsManager } from "@/components/admin/assets/AssetsManager";

async function AssetsLoader() {
  await connection();

  const assets = await prisma.asset.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    include: { translations: true },
  });

  return <AssetsManager initialAssets={assets.map(toAssetData)} />;
}

function AssetsSkeleton() {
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

export default function AssetsPage() {
  return (
    <Suspense fallback={<AssetsSkeleton />}>
      <AssetsLoader />
    </Suspense>
  );
}
