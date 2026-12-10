import { isLocale, type Locale } from "@/lib/i18n";
import type { ArticleCategory, ArticleStatus } from "@/lib/articles";

export const ARTICLE_LOCALES: readonly Locale[] = ["id", "en", "jp"] as const;

export interface ArticleTranslationInput {
  locale: Locale;
  title: string;
  excerpt: string;
  content: string;
  seoTitle: string;
  seoDesc: string;
}

export type ArticleTranslationsMap = Record<Locale, ArticleTranslationInput>;

export interface ArticleFormPayload {
  id?: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string;
  category: ArticleCategory;
  tags: string[];
  status: ArticleStatus;
  isFeatured: boolean;
  publishedAt: string;
  relatedTool: string;
  relatedProjectSlug: string;
  sortOrder: number;
  translations: ArticleTranslationsMap;
}

export interface SaveArticleResult {
  ok: boolean;
  id?: string;
  error?: string;
  fieldErrors?: Partial<Record<"title" | "slug" | "category", string>>;
}

export function emptyArticleTranslations(): ArticleTranslationsMap {
  return Object.fromEntries(
    ARTICLE_LOCALES.map((locale) => [
      locale,
      {
        locale,
        title: "",
        excerpt: "",
        content: "",
        seoTitle: "",
        seoDesc: "",
      },
    ])
  ) as ArticleTranslationsMap;
}

export interface ArticleTranslationRow {
  locale: string;
  title: string | null;
  excerpt: string | null;
  content: string | null;
  seoTitle: string | null;
  seoDesc: string | null;
}

export function toArticleTranslationsMap(
  rows: ArticleTranslationRow[]
): ArticleTranslationsMap {
  const map = emptyArticleTranslations();
  for (const row of rows) {
    if (!isLocale(row.locale)) continue;
    map[row.locale] = {
      locale: row.locale,
      title: row.title ?? "",
      excerpt: row.excerpt ?? "",
      content: row.content ?? "",
      seoTitle: row.seoTitle ?? "",
      seoDesc: row.seoDesc ?? "",
    };
  }
  return map;
}
