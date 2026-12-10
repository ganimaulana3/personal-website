import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { Skeleton } from "@/components/ui/skeleton";
import { ArticleEditor } from "@/components/admin/articles/ArticleEditor";
import { normalizeArticleCategory, type ArticleStatus } from "@/lib/articles";
import {
  toArticleTranslationsMap,
  type ArticleFormPayload,
} from "../types";

function formatDateTimeLocal(date: Date | null): string {
  if (!date) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

async function EditArticleLoader({ id }: { id: string }) {
  await connection();

  const [article, projects] = await Promise.all([
    prisma.article.findUnique({
      where: { id },
      include: { translations: true },
    }),
    prisma.project.findMany({
      select: { slug: true, title: true },
      orderBy: { title: "asc" },
    }),
  ]);

  if (!article) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-6 text-sm text-destructive">
        Artikel tidak ditemukan.
      </div>
    );
  }

  const status: ArticleStatus =
    article.status === "published" ? "published" : "draft";

  const initialData: ArticleFormPayload = {
    id: article.id,
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt ?? "",
    coverImage: article.coverImage ?? "",
    category: normalizeArticleCategory(article.category),
    tags: article.tags,
    status,
    isFeatured: article.isFeatured,
    publishedAt: formatDateTimeLocal(article.publishedAt),
    relatedTool: article.relatedTool ?? "",
    relatedProjectSlug: article.relatedProjectSlug ?? "",
    sortOrder: article.sortOrder,
    translations: toArticleTranslationsMap(article.translations),
  };

  return (
    <div className="mx-auto max-w-6xl">
      <ArticleEditor initialData={initialData} projectSuggestions={projects} />
    </div>
  );
}

export default function EditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      {params.then(({ id }) => (
        <EditArticleLoader id={id} />
      ))}
    </Suspense>
  );
}
