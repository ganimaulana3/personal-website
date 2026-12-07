import type { Locale } from "@/lib/i18n";
import type { AssetData, AssetType } from "@/lib/assets";

export interface AssetTranslationInput {
  title: string;
  description: string;
}

export interface AssetPayload {
  id: string;
  slug: string;
  type: AssetType;
  category: string;
  // Field base = konten locale default ("id")
  title: string;
  description: string;
  // Berlaku untuk semua locale — fileUrl wajib URL http/https eksternal
  fileUrl: string;
  fileName: string;
  fileSizeMb: string; // input teks dalam MB → disimpan bytes di DB
  previewUrl: string;
  tags: string; // comma-separated → string[]
  license: string; // "" | "free" | "cc-by" | "cc-by-nc" | "personal"
  isFeatured: boolean;
  isActive: boolean;
  // Override per locale non-default; locale default tidak perlu di sini
  translations: Partial<Record<Locale, AssetTranslationInput>>;
}

export type SaveAssetResult =
  | { ok: true; asset: AssetData; message: string }
  | {
      ok: false;
      error: string;
      fieldErrors?: Partial<
        Record<
          | "title"
          | "slug"
          | "type"
          | "fileUrl"
          | "fileSizeMb"
          | "previewUrl"
          | "license"
          | "description",
          string
        >
      >;
    };

export type CreateAssetResult =
  | { ok: true; asset: AssetData }
  | { ok: false; error: string };

export type DeleteAssetResult = { ok: true } | { ok: false; error: string };

export type FlagAssetResult = { ok: true } | { ok: false; error: string };

export type ReorderAssetsResult = { ok: true } | { ok: false; error: string };
