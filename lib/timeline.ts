import { locales, type Locale } from "@/lib/i18n";

export type TimelineType = string;

// Konten base (TimelineItem.title/subtitle/description) diperlakukan sebagai
// konten locale default — sama seperti ProfileTranslation pola fallback.
export const DEFAULT_TIMELINE_LOCALE: Locale = "id";

export const LOCALE_META: Record<Locale, { code: string; label: string }> = {
  id: { code: "ID", label: "Indonesia" },
  en: { code: "EN", label: "English" },
  jp: { code: "JP", label: "日本語" },
};

export type TimelineLocaleStatus = "complete" | "partial" | "missing";

export interface TimelineTranslationData {
  locale: Locale;
  title: string | null;
  subtitle: string | null;
  description: string | null;
}

export interface TimelineCategoryTranslationData {
  locale: Locale;
  label: string;
}

export interface TimelineCategoryData {
  id: string;
  slug: string;
  icon: string;
  sortOrder: number;
  showCertificate: boolean;
  translations: TimelineCategoryTranslationData[];
}

export interface TimelineCategoryRecord {
  id: string;
  slug: string;
  icon: string;
  sortOrder: number;
  showCertificate: boolean;
  translations: {
    locale: string;
    label: string;
  }[];
}

export interface TimelineItemData {
  id: string;
  type: TimelineType;
  categoryId?: string | null;
  year: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  certificateUrl: string | null;
  sortOrder: number;
  translations: TimelineTranslationData[];
}

// Bentuk record minimal dari Prisma — dipakai bersama antara server & client
// tanpa mengimpor generated client ke komponen client.
export interface TimelineItemRecord {
  id: string;
  type: string;
  categoryId?: string | null;
  year: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  certificateUrl: string | null;
  sortOrder: number;
  translations: {
    locale: string;
    title: string | null;
    subtitle: string | null;
    description: string | null;
  }[];
}

export function toTimelineType(value: string): TimelineType {
  const trimmed = value.trim();
  return trimmed || "career";
}

export function toTimelineCategoryData(
  category: TimelineCategoryRecord
): TimelineCategoryData {
  return {
    id: category.id,
    slug: category.slug,
    icon: category.icon,
    sortOrder: category.sortOrder,
    showCertificate: category.showCertificate,
    translations: category.translations
      .filter((t) => (locales as readonly string[]).includes(t.locale))
      .map((t) => ({
        locale: t.locale as Locale,
        label: t.label,
      }))
      .sort((a, b) => a.locale.localeCompare(b.locale)),
  };
}

export function resolveCategoryLabel(
  category: TimelineCategoryData | undefined,
  locale: Locale,
  fallbackSlug?: string
): string {
  if (!category) return fallbackSlug ?? "";
  const exact = category.translations.find((t) => t.locale === locale)?.label?.trim();
  if (exact) return exact;
  const def = category.translations
    .find((t) => t.locale === DEFAULT_TIMELINE_LOCALE)
    ?.label?.trim();
  if (def) return def;
  const any = category.translations.find((t) => t.label.trim())?.label?.trim();
  return any || fallbackSlug || category.slug;
}

export function categoriesBySlug(
  categories: TimelineCategoryData[]
): Map<string, TimelineCategoryData> {
  return new Map(categories.map((c) => [c.slug, c]));
}

export function toTimelineItemData(item: TimelineItemRecord): TimelineItemData {
  return {
    id: item.id,
    type: toTimelineType(item.type),
    categoryId: item.categoryId ?? null,
    year: item.year,
    title: item.title,
    subtitle: item.subtitle,
    description: item.description,
    certificateUrl: item.certificateUrl,
    sortOrder: item.sortOrder,
    translations: item.translations
      .filter((t) => (locales as readonly string[]).includes(t.locale))
      .map((t) => ({
        locale: t.locale as Locale,
        title: t.title,
        subtitle: t.subtitle,
        description: t.description,
      }))
      .sort((a, b) => a.locale.localeCompare(b.locale)),
  };
}

export function getTimelineTranslation(
  item: TimelineItemData,
  locale: Locale
): TimelineTranslationData | undefined {
  return item.translations.find((t) => t.locale === locale);
}

// Default locale membaca kolom base; locale lain membaca row translation.
export function timelineLocaleStatus(
  item: TimelineItemData,
  locale: Locale
): TimelineLocaleStatus {
  if (locale === DEFAULT_TIMELINE_LOCALE) {
    return item.title.trim() ? "complete" : "missing";
  }
  const t = getTimelineTranslation(item, locale);
  if (!t) return "missing";
  return t.title?.trim() ? "complete" : "partial";
}

// Resolver fallback: translation[field] -> base[field] -> null
export function resolveTimelineText(
  item: TimelineItemData,
  locale: Locale,
  field: "title" | "subtitle" | "description"
): string | null {
  if (locale === DEFAULT_TIMELINE_LOCALE) {
    return item[field];
  }
  const value = getTimelineTranslation(item, locale)?.[field];
  return value?.trim() ? value : item[field];
}

// Format tahun untuk tampilan — locale Jepang menambahkan sufiks "年"
// ke setiap tahun ("2025" -> "2025年", "2023 - 2026" -> "2023年 - 2026年").
export function formatTimelineYear(year: string, locale: Locale): string {
  if (locale !== "jp") return year;
  return year.replace(/(19|20)\d{2}(?!年)/g, "$&年");
}

// Ambil tahun paling awal dari field `year` item timeline
// (format bebas: "2025", "2023 - 2026", dst).
export function earliestTimelineYear(
  items: TimelineItemData[],
  type: TimelineType
): number | null {
  let earliest: number | null = null;
  for (const item of items) {
    if (item.type !== type) continue;
    for (const match of item.year.matchAll(/(19|20)\d{2}/g)) {
      const year = Number(match[0]);
      if (earliest === null || year < earliest) earliest = year;
    }
  }
  return earliest;
}

export interface TimelineCardItem {
  year: string;
  title: string;
  subtitle: string;
}

// Preview N item untuk TimelineCard di home/about — kosong jika tabel
// timeline belum punya data untuk tipe tersebut.
export function getTimelinePreviewItems(
  items: TimelineItemData[] | undefined,
  type: TimelineType,
  locale: Locale,
  limit = 2
): TimelineCardItem[] {
  return (items ?? [])
    .filter((i) => i.type === type)
    .slice(0, limit)
    .map((item) => ({
      year: item.year,
      title: resolveTimelineText(item, locale, "title") ?? "",
      subtitle: resolveTimelineText(item, locale, "subtitle") ?? "",
    }));
}
