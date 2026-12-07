import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import LinksContent from "@/components/links/LinksContent";
import { getProfile } from "@/lib/profile";
import { getLinkItems } from "@/lib/links-server";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata.links;

function LinksFallback() {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col items-center gap-8 pb-6 pt-4">
      <div className="flex flex-col items-center gap-4">
        <Skeleton className="h-28 w-28 rounded-full" />
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-3 w-56" />
      </div>
      <div className="flex w-full flex-col gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-[68px] rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

async function LinksLoader() {
  const [profile, linkItems] = await Promise.all([
    getProfile(),
    getLinkItems(),
  ]);
  return <LinksContent profile={profile} linkItems={linkItems} />;
}

export default function Links() {
  return (
    <Suspense fallback={<LinksFallback />}>
      <LinksLoader />
    </Suspense>
  );
}
