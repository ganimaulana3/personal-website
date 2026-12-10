import { cacheLife, cacheTag } from "next/cache";
import type { Article, ArticleTranslation } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import {
  normalizeArticleCategory,
  type ArticleStatus,
  type ArticleSummary,
} from "@/lib/articles";

type ArticleWithTranslations = Article & {
  translations: ArticleTranslation[];
};

function toArticleSummary(record: ArticleWithTranslations): ArticleSummary {
  const status: ArticleStatus =
    record.status === "published" ? "published" : "draft";

  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    excerpt: record.excerpt,
    coverImage: record.coverImage,
    category: normalizeArticleCategory(record.category),
    tags: record.tags,
    status,
    isFeatured: record.isFeatured,
    publishedAt: record.publishedAt ? record.publishedAt.toISOString() : null,
    readingTime: record.readingTime,
    relatedTool: record.relatedTool,
    relatedProjectSlug: record.relatedProjectSlug,
    sortOrder: record.sortOrder,
    translations: record.translations.map((t) => ({
      locale: t.locale,
      title: t.title,
      excerpt: t.excerpt,
      content: t.content,
      seoTitle: t.seoTitle,
      seoDesc: t.seoDesc,
    })),
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export async function getPublishedArticles(): Promise<ArticleSummary[]> {
  "use cache";
  cacheLife("days");
  cacheTag("articles");

  const now = new Date();
  const rows = await prisma.article.findMany({
    where: {
      status: "published",
      OR: [{ publishedAt: null }, { publishedAt: { lte: now } }],
    },
    orderBy: [
      { isFeatured: "desc" },
      { sortOrder: "asc" },
      { publishedAt: "desc" },
      { createdAt: "desc" },
    ],
    include: { translations: true },
  });

  return rows.map(toArticleSummary);
}

export async function getPublishedArticleSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("days");
  cacheTag("articles");

  const now = new Date();
  const rows = await prisma.article.findMany({
    where: {
      status: "published",
      OR: [{ publishedAt: null }, { publishedAt: { lte: now } }],
    },
    select: { slug: true },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
  });

  return rows.map((r) => r.slug);
}

export async function getArticleBySlug(
  slug: string
): Promise<ArticleSummary | null> {
  "use cache";
  cacheLife("days");
  cacheTag("articles");

  const now = new Date();
  const row = await prisma.article.findFirst({
    where: {
      slug,
      status: "published",
      OR: [{ publishedAt: null }, { publishedAt: { lte: now } }],
    },
    include: { translations: true },
  });

  return row ? toArticleSummary(row) : null;
}
