import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Pencil, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DeleteArticleButton,
  ToggleArticleStatusButton,
} from "@/components/admin/articles/ArticleListActions";
import type { ArticleStatus } from "@/lib/articles";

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

      {articles.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-sm text-muted-foreground">
              Belum ada artikel. Buat artikel pertama Anda.
            </p>
            <Button asChild className="mt-4">
              <Link href="/admin/articles/new">
                <Plus className="size-4" />
                New Article
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {articles.map((a) => {
            const status: ArticleStatus =
              a.status === "published" ? "published" : "draft";
            return (
              <Card key={a.id} size="sm">
                <CardContent className="flex items-center gap-4">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-md bg-muted">
                    {a.coverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={a.coverImage}
                        alt={a.title}
                        className="size-full object-cover"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center text-[10px] text-muted-foreground">
                        No img
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/articles/${a.id}`}
                        className="truncate font-medium hover:underline"
                      >
                        {a.title}
                      </Link>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          status === "published"
                            ? "bg-emerald-500/10 text-emerald-600"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {status === "published" ? "Published" : "Draft"}
                      </span>
                      {a.isFeatured && (
                        <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-600">
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      /articles/{a.slug} · {a.category ?? "tutorial"} ·{" "}
                      {a.readingTime ?? 1} min · {a._count.translations} locales
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <ToggleArticleStatusButton
                      id={a.id}
                      status={status}
                      title={a.title}
                    />
                    <Button variant="ghost" size="icon-sm" asChild>
                      <Link
                        href={`/admin/articles/${a.id}`}
                        aria-label={`Edit ${a.title}`}
                      >
                        <Pencil className="size-4" />
                      </Link>
                    </Button>
                    <DeleteArticleButton id={a.id} title={a.title} />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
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
