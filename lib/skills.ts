import { locales, type Locale } from "@/lib/i18n";

// Sama seperti TimelineItem: field base (title/label) diperlakukan sebagai
// konten locale default ("id"); SkillGroupTranslation/SkillCategoryTranslation
// hanya menyimpan locale non-default ("en", "jp").
export const DEFAULT_SKILL_LOCALE: Locale = "id";

export const SKILL_TRANSLATION_LOCALES = locales.filter(
  (l) => l !== DEFAULT_SKILL_LOCALE
);

export const SKILL_LOCALE_META: Record<Locale, { code: string; label: string }> = {
  id: { code: "ID", label: "Indonesia" },
  en: { code: "EN", label: "English" },
  jp: { code: "JP", label: "日本語" },
};

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const HEX_COLOR_REGEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
export const LUCIDE_ICON_KEY_REGEX = /^[A-Z][A-Za-z0-9]*$/;

export function clampLevel(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

// ---------- SkillGroup ----------

export interface SkillGroupTranslationData {
  locale: Locale;
  title: string;
}

export interface SkillGroupData {
  id: string;
  slug: string;
  title: string;
  sortOrder: number;
  isActive: boolean;
  skillCount: number;
  translations: SkillGroupTranslationData[];
}

export interface SkillGroupRecord {
  id: string;
  slug: string;
  title: string;
  sortOrder: number;
  isActive: boolean;
  translations: { locale: string; title: string }[];
  _count?: { skills: number };
}

export function toSkillGroupData(group: SkillGroupRecord): SkillGroupData {
  return {
    id: group.id,
    slug: group.slug,
    title: group.title,
    sortOrder: group.sortOrder,
    isActive: group.isActive,
    skillCount: group._count?.skills ?? 0,
    translations: group.translations
      .filter((t) => (locales as readonly string[]).includes(t.locale))
      .map((t) => ({ locale: t.locale as Locale, title: t.title }))
      .sort((a, b) => a.locale.localeCompare(b.locale)),
  };
}

// ---------- SkillCategory ----------

export interface SkillCategoryTranslationData {
  locale: Locale;
  label: string;
}

export interface SkillCategoryData {
  id: string;
  slug: string;
  label: string;
  iconKey: string | null;
  sortOrder: number;
  isActive: boolean;
  skillCount: number;
  translations: SkillCategoryTranslationData[];
}

export interface SkillCategoryRecord {
  id: string;
  slug: string;
  label: string;
  iconKey: string | null;
  sortOrder: number;
  isActive: boolean;
  translations: { locale: string; label: string }[];
  _count?: { skills: number };
}

export function toSkillCategoryData(
  category: SkillCategoryRecord
): SkillCategoryData {
  return {
    id: category.id,
    slug: category.slug,
    label: category.label,
    iconKey: category.iconKey,
    sortOrder: category.sortOrder,
    isActive: category.isActive,
    skillCount: category._count?.skills ?? 0,
    translations: category.translations
      .filter((t) => (locales as readonly string[]).includes(t.locale))
      .map((t) => ({ locale: t.locale as Locale, label: t.label }))
      .sort((a, b) => a.locale.localeCompare(b.locale)),
  };
}

// ---------- Skill ----------

export interface SkillGroupRef {
  id: string;
  slug: string;
  title: string;
  isActive: boolean;
}

export interface SkillCategoryRef {
  id: string;
  slug: string;
  label: string;
  iconKey: string | null;
  isActive: boolean;
}

export interface SkillData {
  id: string;
  name: string;
  level: number;
  iconKey: string | null;
  badge: string | null;
  color: string | null;
  groupId: string | null;
  categoryId: string | null;
  sortOrder: number;
  isFeatured: boolean;
  isActive: boolean;
  group: SkillGroupRef | null;
  category: SkillCategoryRef | null;
}

export interface SkillRecord {
  id: string;
  name: string;
  level: number;
  iconKey: string | null;
  badge: string | null;
  color: string | null;
  groupId: string | null;
  categoryId: string | null;
  sortOrder: number;
  isFeatured: boolean;
  isActive: boolean;
  group: {
    id: string;
    slug: string;
    title: string;
    isActive: boolean;
  } | null;
  category: {
    id: string;
    slug: string;
    label: string;
    iconKey: string | null;
    isActive: boolean;
  } | null;
}

export function toSkillData(skill: SkillRecord): SkillData {
  return {
    id: skill.id,
    name: skill.name,
    level: clampLevel(skill.level),
    iconKey: skill.iconKey,
    badge: skill.badge,
    color: skill.color,
    groupId: skill.groupId,
    categoryId: skill.categoryId,
    sortOrder: skill.sortOrder,
    isFeatured: skill.isFeatured,
    isActive: skill.isActive,
    group: skill.group,
    category: skill.category,
  };
}

export function sortByOrder<T extends { sortOrder: number; id: string }>(
  items: T[]
): T[] {
  return [...items].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id)
  );
}

// ---------- Frontend view-models (halaman publik) ----------
// Pola sama dengan timeline: field base = locale default ("id"),
// translations hanya untuk locale non-default. Resolusi dilakukan di client
// via useI18n().locale — lihat resolveSkillGroupTitle/dst.

export interface SkillGroupContent {
  id: string;
  slug: string;
  title: string;
  translations: SkillGroupTranslationData[];
  items: SkillData[];
}

export interface SkillsPageData {
  categories: SkillCategoryData[];
  groups: SkillGroupContent[];
  skills: SkillData[];
}

export interface SkillGroupContentRecord {
  id: string;
  slug: string;
  title: string;
  translations: { locale: string; title: string }[];
}

export function toSkillGroupContent(
  group: SkillGroupContentRecord,
  items: SkillData[] = []
): SkillGroupContent {
  return {
    id: group.id,
    slug: group.slug,
    title: group.title,
    translations: group.translations
      .filter((t) => (locales as readonly string[]).includes(t.locale))
      .map((t) => ({ locale: t.locale as Locale, title: t.title }))
      .sort((a, b) => a.locale.localeCompare(b.locale)),
    items: sortByOrder(items),
  };
}

export function resolveSkillGroupTitle(
  group: Pick<SkillGroupContent, "title" | "translations">,
  locale: Locale
): string {
  if (locale === DEFAULT_SKILL_LOCALE) return group.title;
  const title = group.translations.find((t) => t.locale === locale)?.title;
  return title?.trim() ? title : group.title;
}

export function resolveSkillCategoryLabel(
  category: Pick<SkillCategoryData, "label" | "translations">,
  locale: Locale
): string {
  if (locale === DEFAULT_SKILL_LOCALE) return category.label;
  const label = category.translations.find(
    (t) => t.locale === locale
  )?.label;
  return label?.trim() ? label : category.label;
}

// Skill.color adalah hex (#RGB/#RRGGBB) dari DB — Tailwind tidak bisa
// men-generate class dari nilai runtime, jadi badge di UI pakai inline style.
// Helper ini menambahkan alpha channel untuk warna background tint.
export function hexWithAlpha(hex: string, alpha: number): string | null {
  const match = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(hex.trim());
  if (!match) return null;

  let digits = match[1];
  if (digits.length === 3) {
    digits = digits
      .split("")
      .map((c) => c + c)
      .join("");
  }

  const clamped = Math.min(1, Math.max(0, alpha));
  const alphaHex = Math.round(clamped * 255)
    .toString(16)
    .padStart(2, "0");
  return `#${digits}${alphaHex}`;
}
