import type { Locale } from "@/lib/i18n";
import type {
  TimelineCategoryData,
  TimelineItemData,
  TimelineType,
} from "@/lib/timeline";

export interface TimelineTranslationInput {
  title: string;
  subtitle: string;
  description: string;
}

export interface TimelineItemPayload {
  id: string;
  type: TimelineType;
  year: string;
  // Field base = konten locale default (DEFAULT_TIMELINE_LOCALE / "id")
  title: string;
  subtitle: string;
  description: string;
  certificateUrl: string;
  // Override per locale non-default; locale default tidak perlu di sini
  translations: Partial<Record<Locale, TimelineTranslationInput>>;
}

export type SaveTimelineResult =
  | { ok: true; item: TimelineItemData; message: string }
  | {
      ok: false;
      error: string;
      fieldErrors?: Partial<Record<"year" | "title" | "type", string>>;
    };

export type CreateTimelineResult =
  | { ok: true; item: TimelineItemData }
  | { ok: false; error: string };

export type DeleteTimelineResult = { ok: true } | { ok: false; error: string };

export type ReorderTimelineResult = { ok: true } | { ok: false; error: string };

export interface TimelineCategoryPayload {
  slug: string;
  icon: string;
  showCertificate: boolean;
  labels: Partial<Record<Locale, string>>;
}

export type SaveCategoryResult =
  | { ok: true; category: TimelineCategoryData; previousSlug?: string }
  | {
      ok: false;
      error: string;
      fieldErrors?: Partial<Record<"slug" | "icon" | "label", string>>;
    };

export type DeleteCategoryResult = { ok: true } | { ok: false; error: string };

export type ReorderCategoriesResult = { ok: true } | { ok: false; error: string };
