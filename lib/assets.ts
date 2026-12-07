import { locales, type Locale } from "@/lib/i18n";

// Shared types & mapper untuk Asset (/assets) — preset, footage & audio.
// Field base (title/description) = konten locale default ("id").
// fileUrl selalu URL eksternal (Google Drive/dll), bukan file yang diupload.

export const DEFAULT_ASSET_LOCALE: Locale = "id";

export const ASSET_TYPES = ["preset", "footage", "audio"] as const;
export type AssetType = (typeof ASSET_TYPES)[number];

export const ASSET_TYPE_LABEL_KEYS: Record<
  AssetType,
  "preset" | "footage" | "audio"
> = {
  preset: "preset",
  footage: "footage",
  audio: "audio",
};

export interface AssetTranslationData {
  locale: Locale;
  title: string | null;
  description: string | null;
}

export interface AssetData {
  id: string;
  slug: string;
  type: AssetType;
  category: string | null;
  title: string;
  description: string | null;
  fileUrl: string;
  fileName: string | null;
  fileSize: number | null;
  mimeType: string | null;
  previewUrl: string | null;
  tags: string[];
  license: string | null;
  isActive: boolean;
  isFeatured: boolean;
  sortOrder: number;
  translations: AssetTranslationData[];
}

export interface AssetRecord {
  id: string;
  slug: string;
  type: string;
  category: string | null;
  title: string;
  description: string | null;
  fileUrl: string;
  fileName: string | null;
  fileSize: number | null;
  mimeType: string | null;
  previewUrl: string | null;
  tags: string[];
  license: string | null;
  isActive: boolean;
  isFeatured: boolean;
  sortOrder: number;
  translations: {
    locale: string;
    title: string | null;
    description: string | null;
  }[];
}

export function toAssetData(asset: AssetRecord): AssetData {
  return {
    id: asset.id,
    slug: asset.slug,
    type: (ASSET_TYPES as readonly string[]).includes(asset.type)
      ? (asset.type as AssetType)
      : "preset",
    category: asset.category,
    title: asset.title,
    description: asset.description,
    fileUrl: asset.fileUrl,
    fileName: asset.fileName,
    fileSize: asset.fileSize,
    mimeType: asset.mimeType,
    previewUrl: asset.previewUrl,
    tags: asset.tags,
    license: asset.license,
    isActive: asset.isActive,
    isFeatured: asset.isFeatured,
    sortOrder: asset.sortOrder,
    translations: asset.translations
      .filter((t) => (locales as readonly string[]).includes(t.locale))
      .map((t) => ({
        locale: t.locale as Locale,
        title: t.title,
        description: t.description,
      }))
      .sort((a, b) => a.locale.localeCompare(b.locale)),
  };
}

export function getAssetTranslation(
  asset: AssetData,
  locale: Locale
): AssetTranslationData | undefined {
  return asset.translations.find((t) => t.locale === locale);
}

// Resolver fallback untuk konten per locale.
export function resolveAssetText(
  asset: AssetData,
  locale: Locale
): { title: string; description: string | null } {
  if (locale === DEFAULT_ASSET_LOCALE) {
    return { title: asset.title, description: asset.description };
  }
  const t = getAssetTranslation(asset, locale);
  return {
    title: t?.title?.trim() ? t.title : asset.title,
    description:
      t?.description?.trim() ? t.description : asset.description,
  };
}

// Format ukuran file human-readable: "48 MB", "1.2 GB".
export function formatFileSize(bytes: number | null): string | null {
  if (bytes == null || bytes <= 0) return null;
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / Math.pow(1024, i);
  return `${value >= 10 || i === 0 ? Math.round(value) : value.toFixed(1)} ${units[i]}`;
}
