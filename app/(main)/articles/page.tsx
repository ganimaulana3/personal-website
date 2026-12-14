import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import ArticlesContent from "@/components/articles/ArticlesContent";
import { getPublishedArticles } from "@/lib/articles-server";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata.articles;

function ArticlesFallback() {
  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>
      <div className="flex gap-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-9 w-24 rounded-full" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-72 w-full rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

async function ArticlesLoader() {
  const articles = await getPublishedArticles();
  return <ArticlesContent articles={articles} />;
}

export default function ArticlesPage() {
  return (
    <Suspense fallback={<ArticlesFallback />}>
      <ArticlesLoader />
    </Suspense>
  );
}
