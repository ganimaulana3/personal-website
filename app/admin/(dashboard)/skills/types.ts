import type { Locale } from "@/lib/i18n";
import type {
  SkillCategoryData,
  SkillData,
  SkillGroupData,
} from "@/lib/skills";

export interface SkillPayload {
  // undefined/null → create baru
  id?: string | null;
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
}

export interface SkillGroupPayload {
  id?: string | null;
  slug: string;
  title: string;
  sortOrder: number;
  isActive: boolean;
  // Hanya locale non-default; field base = locale default ("id")
  translations: Partial<Record<Locale, { title: string }>>;
}

export interface SkillCategoryPayload {
  id?: string | null;
  slug: string;
  label: string;
  iconKey: string | null;
  sortOrder: number;
  isActive: boolean;
  translations: Partial<Record<Locale, { label: string }>>;
}

export type SkillFlag = "isFeatured" | "isActive";
export type TaxonomyKind = "group" | "category";

export type SaveSkillResult =
  | { ok: true; item: SkillData; message: string }
  | {
      ok: false;
      error: string;
      fieldErrors?: Partial<
        Record<
          | "name"
          | "level"
          | "iconKey"
          | "color"
          | "groupId"
          | "categoryId"
          | "sortOrder",
          string
        >
      >;
    };

export type SaveSkillGroupResult =
  | { ok: true; item: SkillGroupData; message: string }
  | {
      ok: false;
      error: string;
      fieldErrors?: Partial<Record<"slug" | "title" | "sortOrder", string>>;
    };

export type SaveSkillCategoryResult =
  | { ok: true; item: SkillCategoryData; message: string }
  | {
      ok: false;
      error: string;
      fieldErrors?: Partial<
        Record<"slug" | "label" | "iconKey" | "sortOrder", string>
      >;
    };

export type DeleteResult = { ok: true } | { ok: false; error: string };
export type FlagResult = { ok: true } | { ok: false; error: string };
export type ReorderResult = { ok: true } | { ok: false; error: string };
