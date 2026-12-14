import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import ArticlesList from "@/components/admin/articles/ArticlesList";

async function ArticlesListLoader() {
  await connection();

  const articles = await prisma.article.findMany({
    orderBy: [
      { sortOrder: "asc" },
      { publishedAt: "desc" },
      { updatedAt: "desc" },
    ],
    include: {
      _count: { select: { translations: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Articles</h1>
          <p className="text-sm text-muted-foreground">
            Kelola artikel blog, tutorial, dan studi kasus untuk /articles.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/articles/new">
            <Plus className="size-4" />
            New Article
          </Link>
        </Button>
      </div>

      <ArticlesList
        articles={articles.map((a) => ({
          id: a.id,
          title: a.title,
          slug: a.slug,
          coverImage: a.coverImage,
          category: a.category,
          status: a.status,
          isFeatured: a.isFeatured,
          readingTime: a.readingTime,
          tags: a.tags,
          sortOrder: a.sortOrder,
          translationsCount: a._count.translations,
        }))}
      />
    </div>
  );
}

export default function AdminArticlesPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      }
    >
      <ArticlesListLoader />
    </Suspense>
  );
}
