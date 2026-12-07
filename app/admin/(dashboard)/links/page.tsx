import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { toLinkItemData } from "@/lib/links";
import { Skeleton } from "@/components/ui/skeleton";
import { LinksManager } from "@/components/admin/links/LinksManager";

async function LinksLoader() {
  await connection();

  const items = await prisma.linkItem.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    include: { translations: true },
  });

  return <LinksManager initialItems={items.map(toLinkItemData)} />;
}

function LinksSkeleton() {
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

export default function LinksPage() {
  return (
    <Suspense fallback={<LinksSkeleton />}>
      <LinksLoader />
    </Suspense>
  );
}
