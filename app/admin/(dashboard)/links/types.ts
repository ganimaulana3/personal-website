import type { Locale } from "@/lib/i18n";
import type { LinkItemData } from "@/lib/links";

export interface LinkTranslationInput {
  title: string;
  description: string;
}

export interface LinkItemPayload {
  id: string;
  // Field base = konten locale default ("id")
  title: string;
  description: string;
  // Berlaku untuk semua locale
  url: string;
  iconKey: string | null;
  isActive: boolean;
  // Override per locale non-default; locale default tidak perlu di sini
  translations: Partial<Record<Locale, LinkTranslationInput>>;
}

export type SaveLinkResult =
  | { ok: true; item: LinkItemData; message: string }
  | {
      ok: false;
      error: string;
      fieldErrors?: Partial<
        Record<"title" | "url" | "iconKey" | "description", string>
      >;
    };

export type CreateLinkResult =
  | { ok: true; item: LinkItemData }
  | { ok: false; error: string };

export type DeleteLinkResult = { ok: true } | { ok: false; error: string };

export type FlagLinkResult = { ok: true } | { ok: false; error: string };

export type ReorderLinksResult = { ok: true } | { ok: false; error: string };
