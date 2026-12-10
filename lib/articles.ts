import type { Locale } from "@/lib/i18n";

export type ArticleCategory = "tutorial" | "case-study" | "news";
export type ArticleStatus = "draft" | "published";

export const ARTICLE_CATEGORIES: readonly ArticleCategory[] = [
  "tutorial",
  "case-study",
  "news",
] as const;

export const ARTICLE_CATEGORY_SET = new Set<string>(ARTICLE_CATEGORIES);

export function normalizeArticleCategory(value: string | null | undefined): ArticleCategory {
  if (value && ARTICLE_CATEGORY_SET.has(value)) {
    return value as ArticleCategory;
  }
  return "tutorial";
}

export interface ArticleTranslationItem {
  locale: string;
  title: string | null;
  excerpt: string | null;
  content: string | null;
  seoTitle: string | null;
  seoDesc: string | null;
}

export interface ArticleSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  coverImage: string | null;
  category: ArticleCategory;
  tags: string[];
  status: ArticleStatus;
  isFeatured: boolean;
  publishedAt: string | null;
  readingTime: number | null;
  relatedTool: string | null;
  relatedProjectSlug: string | null;
  sortOrder: number;
  translations: ArticleTranslationItem[];
  createdAt: string;
  updatedAt: string;
}

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface ResolvedArticleContent {
  title: string;
  excerpt: string | null;
  content: string;
  seoTitle: string;
  seoDesc: string | null;
}

export function resolveArticleLocale(
  article: Pick<ArticleSummary, "title" | "excerpt" | "translations">,
  locale: Locale
): ResolvedArticleContent {
  const byLocale = new Map(article.translations.map((t) => [t.locale, t]));
  const preferred = byLocale.get(locale);
  const idRow = byLocale.get("id");
  const enRow = byLocale.get("en");

  const title =
    preferred?.title?.trim() ||
    idRow?.title?.trim() ||
    article.title ||
    enRow?.title?.trim() ||
    "";

  const excerpt =
    preferred?.excerpt?.trim() ||
    idRow?.excerpt?.trim() ||
    article.excerpt ||
    enRow?.excerpt?.trim() ||
    null;

  const content =
    preferred?.content?.trim() ||
    idRow?.content?.trim() ||
    enRow?.content?.trim() ||
    "";

  const seoTitle = preferred?.seoTitle?.trim() || idRow?.seoTitle?.trim() || title;
  const seoDesc =
    preferred?.seoDesc?.trim() || idRow?.seoDesc?.trim() || excerpt;

  return { title, excerpt, content, seoTitle, seoDesc };
}

export function estimateReadingTime(html: string): number {
  const text = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z0-9#]+;/gi, " ")
    .trim();
  if (!text) return 1;
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

const DATE_LOCALE_MAP: Record<Locale, string> = {
  id: "id-ID",
  en: "en-US",
  jp: "ja-JP",
};

export function formatArticleDate(
  isoDate: string | null | undefined,
  locale: Locale
): string | null {
  if (!isoDate) return null;
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat(DATE_LOCALE_MAP[locale], {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}
