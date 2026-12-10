"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getCurrentUser } from "@/lib/auth/dal";
import { prisma } from "@/lib/prisma";
import {
  ARTICLE_CATEGORY_SET,
  estimateReadingTime,
  type ArticleStatus,
} from "@/lib/articles";
import {
  ARTICLE_LOCALES,
  type ArticleFormPayload,
  type SaveArticleResult,
} from "./types";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function toNullable(value: string | null | undefined): string | null {
  const trimmed = (value ?? "").trim();
  return trimmed.length > 0 ? trimmed : null;
}

function isValidUrl(value: string): boolean {
  if (value.startsWith("/")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function revalidateArticles(slug?: string) {
  updateTag("articles");
  revalidatePath("/articles");
  if (slug) {
    revalidatePath(`/articles/${slug}`);
  }
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin/articles");
}

function validatePayload(payload: ArticleFormPayload) {
  const fieldErrors: NonNullable<SaveArticleResult["fieldErrors"]> = {};

  const title = payload.title.trim();
  if (!title) fieldErrors.title = "Judul wajib diisi.";

  const slug = payload.slug.trim().toLowerCase();
  if (!slug) fieldErrors.slug = "Slug wajib diisi.";
  else if (!SLUG_REGEX.test(slug)) {
    fieldErrors.slug =
      "Slug hanya boleh huruf kecil, angka, dan tanda hubung.";
  }

  if (!ARTICLE_CATEGORY_SET.has(payload.category)) {
    fieldErrors.category = "Kategori tidak valid.";
  }

  const coverImage = payload.coverImage.trim();
  if (coverImage && !isValidUrl(coverImage)) {
    return {
      ok: false as const,
      error: "Format URL cover image tidak valid.",
    };
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false as const,
      error: "Periksa kembali field yang wajib diisi.",
      fieldErrors,
    };
  }

  const status: ArticleStatus =
    payload.status === "published" ? "published" : "draft";

  let publishedAt: Date | null = null;
  if (payload.publishedAt.trim()) {
    const parsed = new Date(payload.publishedAt);
    if (!Number.isNaN(parsed.getTime())) {
      publishedAt = parsed;
    }
  } else if (status === "published") {
    publishedAt = new Date();
  }

  const primaryContent =
    payload.translations.id?.content ||
    payload.translations.en?.content ||
    payload.translations.jp?.content ||
    "";
  const readingTime = estimateReadingTime(primaryContent);

  const tags = Array.from(
    new Set(
      payload.tags
        .map((t) => t.trim().toLowerCase())
        .filter((t) => t.length > 0)
    )
  );

  const translations = ARTICLE_LOCALES.map((locale) => {
    const t = payload.translations[locale];
    return {
      locale,
      title: toNullable(t?.title),
      excerpt: toNullable(t?.excerpt),
      content: toNullable(t?.content),
      seoTitle: toNullable(t?.seoTitle),
      seoDesc: toNullable(t?.seoDesc),
    };
  }).filter(
    (t) =>
      t.title !== null ||
      t.excerpt !== null ||
      t.content !== null ||
      t.seoTitle !== null ||
      t.seoDesc !== null
  );

  return {
    ok: true as const,
    data: {
      slug,
      title,
      excerpt: toNullable(payload.excerpt),
      coverImage: toNullable(coverImage),
      category: payload.category,
      tags,
      status,
      isFeatured: Boolean(payload.isFeatured),
      publishedAt,
      readingTime,
      relatedTool: toNullable(payload.relatedTool),
      relatedProjectSlug: toNullable(payload.relatedProjectSlug),
      sortOrder: Number.isFinite(payload.sortOrder) ? payload.sortOrder : 0,
      translations,
    },
  };
}

export async function saveArticleAction(
  payload: ArticleFormPayload
): Promise<SaveArticleResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Unauthorized" };
  }

  const validated = validatePayload(payload);
  if (!validated.ok) {
    return {
      ok: false,
      error: validated.error,
      fieldErrors: validated.fieldErrors,
    };
  }

  const { translations, ...articleData } = validated.data;

  try {
    if (payload.id) {
      const existing = await prisma.article.findUnique({
        where: { id: payload.id },
        select: { id: true, slug: true },
      });
      if (!existing) {
        return { ok: false, error: "Artikel tidak ditemukan." };
      }

      const conflict = await prisma.article.findFirst({
        where: { slug: articleData.slug, id: { not: payload.id } },
        select: { id: true },
      });
      if (conflict) {
        return {
          ok: false,
          error: "Slug sudah digunakan artikel lain.",
          fieldErrors: { slug: "Slug sudah digunakan." },
        };
      }

      await prisma.$transaction(async (tx) => {
        await tx.article.update({
          where: { id: payload.id },
          data: articleData,
        });
        await tx.articleTranslation.deleteMany({
          where: { articleId: payload.id },
        });
        if (translations.length > 0) {
          await tx.articleTranslation.createMany({
            data: translations.map((t) => ({
              ...t,
              articleId: payload.id!,
            })),
          });
        }
      });

      revalidateArticles(existing.slug);
      if (existing.slug !== articleData.slug) {
        revalidateArticles(articleData.slug);
      }
      return { ok: true, id: payload.id };
    }

    const conflict = await prisma.article.findUnique({
      where: { slug: articleData.slug },
      select: { id: true },
    });
    if (conflict) {
      return {
        ok: false,
        error: "Slug sudah digunakan artikel lain.",
        fieldErrors: { slug: "Slug sudah digunakan." },
      };
    }

    const created = await prisma.article.create({
      data: {
        ...articleData,
        translations: {
          create: translations,
        },
      },
      select: { id: true, slug: true },
    });

    revalidateArticles(created.slug);
    return { ok: true, id: created.id };
  } catch (err) {
    console.error("saveArticleAction error:", err);
    return { ok: false, error: "Gagal menyimpan artikel." };
  }
}

export async function deleteArticleAction(
  id: string
): Promise<{ ok: boolean; error?: string }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Unauthorized" };

  try {
    const deleted = await prisma.article.delete({
      where: { id },
      select: { slug: true },
    });
    revalidateArticles(deleted.slug);
    return { ok: true };
  } catch {
    return { ok: false, error: "Gagal menghapus artikel." };
  }
}

export async function toggleArticleStatusAction(
  id: string,
  nextStatus: ArticleStatus
): Promise<{ ok: boolean; error?: string }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Unauthorized" };

  try {
    const existing = await prisma.article.findUnique({
      where: { id },
      select: { slug: true, publishedAt: true },
    });
    if (!existing) return { ok: false, error: "Artikel tidak ditemukan." };

    await prisma.article.update({
      where: { id },
      data: {
        status: nextStatus,
        publishedAt:
          nextStatus === "published" && !existing.publishedAt
            ? new Date()
            : existing.publishedAt,
      },
    });
    revalidateArticles(existing.slug);
    return { ok: true };
  } catch {
    return { ok: false, error: "Gagal mengubah status artikel." };
  }
}
