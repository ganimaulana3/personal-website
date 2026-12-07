import { locales, type Locale } from "@/lib/i18n";

// Shared types & mapper untuk LinkItem (/links) — dipakai server page,
// admin, dan komponen client tanpa mengimpor generated Prisma client.
// Field base (title/description) = konten locale default ("id").

export const DEFAULT_LINK_LOCALE: Locale = "id";

export const LOCALE_META: Record<Locale, { code: string; label: string }> = {
  id: { code: "ID", label: "Indonesia" },
  en: { code: "EN", label: "English" },
  jp: { code: "JP", label: "日本語" },
};

// iconKey yang dikenal LinksContent — "globe" fallback / default.
export const LINK_ICON_KEYS = [
  "github",
  "linkedin",
  "instagram",
  "tiktok",
  "youtube",
  "discord",
  "globe",
] as const;

export type LinkLocaleStatus = "complete" | "partial" | "missing";

export interface LinkItemTranslationData {
  locale: Locale;
  title: string | null;
  description: string | null;
}

export interface LinkItemData {
  id: string;
  title: string;
  url: string;
  description: string | null;
  iconKey: string | null;
  isActive: boolean;
  sortOrder: number;
  translations: LinkItemTranslationData[];
}

export interface LinkItemRecord {
  id: string;
  title: string;
  url: string;
  description: string | null;
  iconKey: string | null;
  isActive: boolean;
  sortOrder: number;
  translations: {
    locale: string;
    title: string | null;
    description: string | null;
  }[];
}

export function toLinkItemData(item: LinkItemRecord): LinkItemData {
  return {
    id: item.id,
    title: item.title,
    url: item.url,
    description: item.description,
    iconKey: item.iconKey,
    isActive: item.isActive,
    sortOrder: item.sortOrder,
    translations: item.translations
      .filter((t) => (locales as readonly string[]).includes(t.locale))
      .map((t) => ({
        locale: t.locale as Locale,
        title: t.title,
        description: t.description,
      }))
      .sort((a, b) => a.locale.localeCompare(b.locale)),
  };
}

export function getLinkTranslation(
  item: LinkItemData,
  locale: Locale
): LinkItemTranslationData | undefined {
  return item.translations.find((t) => t.locale === locale);
}

export function linkLocaleStatus(
  item: LinkItemData,
  locale: Locale
): LinkLocaleStatus {
  if (locale === DEFAULT_LINK_LOCALE) {
    return item.title.trim() ? "complete" : "missing";
  }
  const t = getLinkTranslation(item, locale);
  if (!t || (!t.title?.trim() && !t.description?.trim())) return "missing";
  return t.title?.trim() ? "complete" : "partial";
}

// Resolver fallback untuk konten per locale.
export function resolveLinkText(
  item: LinkItemData,
  locale: Locale
): { title: string; description: string | null } {
  if (locale === DEFAULT_LINK_LOCALE) {
    return { title: item.title, description: item.description };
  }
  const t = getLinkTranslation(item, locale);
  return {
    title: t?.title?.trim() ? t.title : item.title,
    description:
      t?.description?.trim() ? t.description : item.description,
  };
}
