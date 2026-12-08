import { isLocale, type Locale } from "@/lib/i18n";

export type ProjectCategory = "web" | "mobile" | "others";
export type ProjectImageKind = "mockup" | "gallery";
export type ProjectFeatureKind = "feature" | "contribution";
export type UploadStatus = "done" | "uploading" | "error";

// Konten utama project sudah berbahasa Indonesia — translasi hanya untuk
// bahasa lain. Locale "id" sengaja tidak diterjemahkan.
export const PROJECT_TRANSLATION_LOCALES = ["en", "jp"] as const;
export type ProjectTranslationLocale =
  (typeof PROJECT_TRANSLATION_LOCALES)[number];

export interface ProjectTranslationInput {
  locale: Locale;
  title: string;
  description: string;
  role: string;
  startDate: string;
}

export type ProjectTranslationsMap = Record<
  ProjectTranslationLocale,
  ProjectTranslationInput
>;

export function emptyProjectTranslations(): ProjectTranslationsMap {
  return Object.fromEntries(
    PROJECT_TRANSLATION_LOCALES.map((locale) => [
      locale,
      { locale, title: "", description: "", role: "", startDate: "" },
    ])
  ) as ProjectTranslationsMap;
}

export interface ProjectTranslationRow {
  locale: string;
  title: string | null;
  description: string | null;
  role: string | null;
  startDate: string | null;
}

export function toProjectTranslationsMap(
  rows: ProjectTranslationRow[]
): ProjectTranslationsMap {
  const map = emptyProjectTranslations();
  for (const row of rows) {
    if (!isLocale(row.locale)) continue;
    if (!(PROJECT_TRANSLATION_LOCALES as readonly string[]).includes(row.locale))
      continue;
    const locale = row.locale as ProjectTranslationLocale;
    map[locale] = {
      locale,
      title: row.title ?? "",
      description: row.description ?? "",
      role: row.role ?? "",
      startDate: row.startDate ?? "",
    };
  }
  return map;
}

export function toFeatureTranslationsMap(
  rows: { locale: string; text: string }[]
): Partial<Record<Locale, string>> {
  const map: Partial<Record<Locale, string>> = {};
  for (const row of rows) {
    if (!isLocale(row.locale)) continue;
    if (!(PROJECT_TRANSLATION_LOCALES as readonly string[]).includes(row.locale))
      continue;
    map[row.locale] = row.text;
  }
  return map;
}

export interface ProjectImageInput {
  id?: string;
  clientKey: string;
  url: string;
  alt: string;
  kind: ProjectImageKind;
  sortOrder: number;
  status?: UploadStatus;
  previewUrl?: string;
}

export interface ProjectTagInput {
  id?: string;
  clientKey: string;
  name: string;
  color: string;
}

export interface ProjectFeatureImageInput {
  id?: string;
  clientKey: string;
  url: string;
  alt: string;
  showInGallery: boolean;
  sortOrder: number;
  status?: UploadStatus;
  previewUrl?: string;
}

export interface ProjectFeatureCategoryInput {
  id: string;
  slug: string;
  label: string;
  sortOrder: number;
  isActive: boolean;
}

export interface ProjectFeatureInput {
  id?: string;
  clientKey: string;
  text: string;
  kind: ProjectFeatureKind;
  categoryId: string | null;
  sortOrder: number;
  translations?: Partial<Record<Locale, string>>;
  images?: ProjectFeatureImageInput[];
}

export interface ProjectFormPayload {
  id?: string;
  slug: string;
  title: string;
  description: string;
  category: ProjectCategory;
  thumbnail: string;
  link: string;
  featured: boolean;
  videoUrl: string;
  videoDuration: string;
  startDate: string;
  role: string;
  isPublished: boolean;
  sortOrder: number;
  images: ProjectImageInput[];
  tags: ProjectTagInput[];
  features: ProjectFeatureInput[];
  translations: ProjectTranslationsMap;
}

export interface ProjectListItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  isPublished: boolean;
  featured: boolean;
  sortOrder: number;
  thumbnail: string | null;
}

export interface SaveProjectResult {
  ok: boolean;
  error?: string;
  message?: string;
  project?: ProjectFormPayload;
  fieldErrors?: Partial<Record<"title" | "slug" | "description" | "category", string>>;
}
