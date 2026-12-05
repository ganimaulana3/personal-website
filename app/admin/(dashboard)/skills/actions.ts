"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getCurrentUser } from "@/lib/auth/dal";
import { prisma } from "@/lib/prisma";
import {
  clampLevel,
  HEX_COLOR_REGEX,
  LUCIDE_ICON_KEY_REGEX,
  SKILL_TRANSLATION_LOCALES,
  SLUG_REGEX,
  toSkillCategoryData,
  toSkillData,
  toSkillGroupData,
  type SkillCategoryRecord,
  type SkillGroupRecord,
  type SkillRecord,
} from "@/lib/skills";
import { isSkillIconKey } from "@/components/skills/skillIconRegistry";
import type { Prisma } from "@/generated/prisma/client";
import type {
  DeleteResult,
  FlagResult,
  ReorderResult,
  SaveSkillCategoryResult,
  SaveSkillGroupResult,
  SaveSkillResult,
  SkillCategoryPayload,
  SkillFlag,
  SkillGroupPayload,
  SkillPayload,
  TaxonomyKind,
} from "./types";

const UNAUTHORIZED = "Sesi Anda telah berakhir. Silakan login kembali.";

function toNullable(value: string | null | undefined): string | null {
  const trimmed = (value ?? "").trim();
  return trimmed.length > 0 ? trimmed : null;
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { code?: string }).code === "P2002"
  );
}

function revalidateSkillPaths() {
  updateTag("skills");
  revalidatePath("/admin/skills");
  revalidatePath("/skills");
  revalidatePath("/");
  revalidatePath("/about");
}

async function requireUser() {
  const user = await getCurrentUser();
  return user ? null : UNAUTHORIZED;
}

const SKILL_INCLUDE = {
  group: { select: { id: true, slug: true, title: true, isActive: true } },
  category: {
    select: {
      id: true,
      slug: true,
      label: true,
      iconKey: true,
      isActive: true,
    },
  },
} as const;

// ============================ SKILL ============================

export async function saveSkillAction(
  payload: SkillPayload
): Promise<SaveSkillResult> {
  const authError = await requireUser();
  if (authError) return { ok: false, error: authError };

  const fieldErrors: NonNullable<
    Extract<SaveSkillResult, { ok: false }>["fieldErrors"]
  > = {};

  const name = payload.name.trim();
  if (!name) fieldErrors.name = "Nama skill wajib diisi.";

  const level = clampLevel(Number(payload.level));
  if (!Number.isFinite(Number(payload.level))) {
    fieldErrors.level = "Level harus berupa angka.";
  }

  const iconKey = toNullable(payload.iconKey);
  if (iconKey && !isSkillIconKey(iconKey)) {
    fieldErrors.iconKey = "Icon key tidak dikenal.";
  }

  const color = toNullable(payload.color);
  if (color && !HEX_COLOR_REGEX.test(color)) {
    fieldErrors.color = "Format warna harus #RGB atau #RRGGBB.";
  }

  const sortOrder = Number.isFinite(payload.sortOrder)
    ? Math.max(0, Math.round(payload.sortOrder))
    : 0;

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: "Mohon perbaiki field yang ditandai.",
      fieldErrors,
    };
  }

  const data = {
    name,
    level,
    iconKey,
    badge: toNullable(payload.badge),
    color,
    groupId: toNullable(payload.groupId),
    categoryId: toNullable(payload.categoryId),
    sortOrder,
    isFeatured: Boolean(payload.isFeatured),
    isActive: Boolean(payload.isActive),
  };

  try {
    let saved: SkillRecord;
    if (payload.id) {
      saved = (await prisma.skill.update({
        where: { id: payload.id },
        data,
        include: SKILL_INCLUDE,
      })) as SkillRecord;
    } else {
      // Create → taruh di akhir urutan
      const last = await prisma.skill.findFirst({
        orderBy: { sortOrder: "desc" },
        select: { sortOrder: true },
      });
      saved = (await prisma.skill.create({
        data: { ...data, sortOrder: (last?.sortOrder ?? -1) + 1 },
        include: SKILL_INCLUDE,
      })) as SkillRecord;
    }

    revalidateSkillPaths();
    return {
      ok: true,
      item: toSkillData(saved),
      message: payload.id
        ? "Skill berhasil disimpan."
        : "Skill baru berhasil dibuat.",
    };
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { ok: false, error: "Data skill melanggar constraint unik." };
    }
    console.error("saveSkillAction error:", error);
    return { ok: false, error: "Terjadi kesalahan saat menyimpan skill." };
  }
}

export async function deleteSkillAction(id: string): Promise<DeleteResult> {
  const authError = await requireUser();
  if (authError) return { ok: false, error: authError };

  try {
    await prisma.skill.delete({ where: { id } });
    revalidateSkillPaths();
    return { ok: true };
  } catch (error) {
    console.error("deleteSkillAction error:", error);
    return { ok: false, error: "Gagal menghapus skill." };
  }
}

export async function setSkillFlagAction(
  id: string,
  field: SkillFlag,
  value: boolean
): Promise<FlagResult> {
  const authError = await requireUser();
  if (authError) return { ok: false, error: authError };

  if (field !== "isFeatured" && field !== "isActive") {
    return { ok: false, error: "Field tidak valid." };
  }

  try {
    await prisma.skill.update({
      where: { id },
      data: { [field]: Boolean(value) },
    });
    revalidateSkillPaths();
    return { ok: true };
  } catch (error) {
    console.error("setSkillFlagAction error:", error);
    return { ok: false, error: "Gagal mengubah status skill." };
  }
}

// Urutan baru dalam satu scope (semua skill, atau subset satu group).
// Slot sortOrder lama dipertahankan agar urutan flat view tidak bergeser liar.
export async function reorderSkillsAction(
  orderedIds: string[]
): Promise<ReorderResult> {
  const authError = await requireUser();
  if (authError) return { ok: false, error: authError };

  if (orderedIds.length === 0) return { ok: true };

  try {
    await prisma.$transaction(async (tx) => {
      const existing = await tx.skill.findMany({
        where: { id: { in: orderedIds } },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        select: { id: true, sortOrder: true },
      });
      const slots = existing.map((s) => s.sortOrder).sort((a, b) => a - b);

      for (let i = 0; i < orderedIds.length; i++) {
        const slot = slots[i];
        if (slot === undefined) break;
        await tx.skill.updateMany({
          where: { id: orderedIds[i] },
          data: { sortOrder: slot },
        });
      }
    }, { timeout: 15000, maxWait: 10000 });

    revalidateSkillPaths();
    return { ok: true };
  } catch (error) {
    console.error("reorderSkillsAction error:", error);
    return { ok: false, error: "Gagal menyimpan urutan skill." };
  }
}

// ============================ SKILL GROUP ============================

async function syncGroupTranslations(
  tx: Prisma.TransactionClient,
  groupId: string,
  translations: SkillGroupPayload["translations"]
) {
  for (const locale of SKILL_TRANSLATION_LOCALES) {
    const title = toNullable(translations[locale]?.title);
    if (!title) {
      await tx.skillGroupTranslation.deleteMany({
        where: { groupId, locale },
      });
      continue;
    }
    await tx.skillGroupTranslation.upsert({
      where: { groupId_locale: { groupId, locale } },
      create: { groupId, locale, title },
      update: { title },
    });
  }
  // Row locale "id" redundan — field base sudah menjadi konten default (id)
  await tx.skillGroupTranslation.deleteMany({
    where: { groupId, locale: "id" },
  });
}

export async function saveSkillGroupAction(
  payload: SkillGroupPayload
): Promise<SaveSkillGroupResult> {
  const authError = await requireUser();
  if (authError) return { ok: false, error: authError };

  const fieldErrors: NonNullable<
    Extract<SaveSkillGroupResult, { ok: false }>["fieldErrors"]
  > = {};

  const slug = payload.slug.trim().toLowerCase();
  if (!slug) fieldErrors.slug = "Slug wajib diisi.";
  else if (!SLUG_REGEX.test(slug))
    fieldErrors.slug = "Slug hanya boleh huruf kecil, angka, dan tanda hubung.";

  const title = payload.title.trim();
  if (!title) fieldErrors.title = "Judul (default) wajib diisi.";

  const sortOrder = Number.isFinite(payload.sortOrder)
    ? Math.round(payload.sortOrder)
    : 0;

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: "Mohon perbaiki field yang ditandai.",
      fieldErrors,
    };
  }

  try {
    const saved = await prisma.$transaction(async (tx) => {
      const data = {
        slug,
        title,
        sortOrder,
        isActive: Boolean(payload.isActive),
      };

      const group = payload.id
        ? await tx.skillGroup.update({
            where: { id: payload.id },
            data,
          })
        : await tx.skillGroup.create({ data });

      await syncGroupTranslations(tx, group.id, payload.translations);

      return tx.skillGroup.findUniqueOrThrow({
        where: { id: group.id },
        include: { translations: true, _count: { select: { skills: true } } },
      });
    }, { timeout: 15000, maxWait: 10000 });

    revalidateSkillPaths();
    return {
      ok: true,
      item: toSkillGroupData(saved as SkillGroupRecord),
      message: payload.id
        ? "Group berhasil disimpan."
        : "Group baru berhasil dibuat.",
    };
  } catch (error) {
    if (isUniqueViolation(error)) {
      return {
        ok: false,
        error: "Slug sudah digunakan oleh group lain.",
        fieldErrors: { slug: "Slug sudah digunakan." },
      };
    }
    console.error("saveSkillGroupAction error:", error);
    return { ok: false, error: "Terjadi kesalahan saat menyimpan group." };
  }
}

export async function deleteSkillGroupAction(id: string): Promise<DeleteResult> {
  const authError = await requireUser();
  if (authError) return { ok: false, error: authError };

  try {
    await prisma.skillGroup.delete({ where: { id } });
    revalidateSkillPaths();
    return { ok: true };
  } catch (error) {
    console.error("deleteSkillGroupAction error:", error);
    return { ok: false, error: "Gagal menghapus group." };
  }
}

// ============================ SKILL CATEGORY ============================

async function syncCategoryTranslations(
  tx: Prisma.TransactionClient,
  categoryId: string,
  translations: SkillCategoryPayload["translations"]
) {
  for (const locale of SKILL_TRANSLATION_LOCALES) {
    const label = toNullable(translations[locale]?.label);
    if (!label) {
      await tx.skillCategoryTranslation.deleteMany({
        where: { categoryId, locale },
      });
      continue;
    }
    await tx.skillCategoryTranslation.upsert({
      where: { categoryId_locale: { categoryId, locale } },
      create: { categoryId, locale, label },
      update: { label },
    });
  }
  await tx.skillCategoryTranslation.deleteMany({
    where: { categoryId, locale: "id" },
  });
}

export async function saveSkillCategoryAction(
  payload: SkillCategoryPayload
): Promise<SaveSkillCategoryResult> {
  const authError = await requireUser();
  if (authError) return { ok: false, error: authError };

  const fieldErrors: NonNullable<
    Extract<SaveSkillCategoryResult, { ok: false }>["fieldErrors"]
  > = {};

  const slug = payload.slug.trim().toLowerCase();
  if (!slug) fieldErrors.slug = "Slug wajib diisi.";
  else if (!SLUG_REGEX.test(slug))
    fieldErrors.slug = "Slug hanya boleh huruf kecil, angka, dan tanda hubung.";

  const label = payload.label.trim();
  if (!label) fieldErrors.label = "Label (default) wajib diisi.";

  const iconKey = toNullable(payload.iconKey);
  if (iconKey && !LUCIDE_ICON_KEY_REGEX.test(iconKey)) {
    fieldErrors.iconKey = "Nama icon Lucide tidak valid.";
  }

  const sortOrder = Number.isFinite(payload.sortOrder)
    ? Math.round(payload.sortOrder)
    : 0;

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: "Mohon perbaiki field yang ditandai.",
      fieldErrors,
    };
  }

  try {
    const saved = await prisma.$transaction(async (tx) => {
      const data = {
        slug,
        label,
        iconKey,
        sortOrder,
        isActive: Boolean(payload.isActive),
      };

      const category = payload.id
        ? await tx.skillCategory.update({
            where: { id: payload.id },
            data,
          })
        : await tx.skillCategory.create({ data });

      await syncCategoryTranslations(tx, category.id, payload.translations);

      return tx.skillCategory.findUniqueOrThrow({
        where: { id: category.id },
        include: { translations: true, _count: { select: { skills: true } } },
      });
    }, { timeout: 15000, maxWait: 10000 });

    revalidateSkillPaths();
    return {
      ok: true,
      item: toSkillCategoryData(saved as SkillCategoryRecord),
      message: payload.id
        ? "Kategori berhasil disimpan."
        : "Kategori baru berhasil dibuat.",
    };
  } catch (error) {
    if (isUniqueViolation(error)) {
      return {
        ok: false,
        error: "Slug sudah digunakan oleh kategori lain.",
        fieldErrors: { slug: "Slug sudah digunakan." },
      };
    }
    console.error("saveSkillCategoryAction error:", error);
    return { ok: false, error: "Terjadi kesalahan saat menyimpan kategori." };
  }
}

export async function deleteSkillCategoryAction(
  id: string
): Promise<DeleteResult> {
  const authError = await requireUser();
  if (authError) return { ok: false, error: authError };

  try {
    await prisma.skillCategory.delete({ where: { id } });
    revalidateSkillPaths();
    return { ok: true };
  } catch (error) {
    console.error("deleteSkillCategoryAction error:", error);
    return { ok: false, error: "Gagal menghapus kategori." };
  }
}

// ============================ TAXONOMY TOGGLE & REORDER ============================

export async function setTaxonomyFlagAction(
  kind: TaxonomyKind,
  id: string,
  value: boolean
): Promise<FlagResult> {
  const authError = await requireUser();
  if (authError) return { ok: false, error: authError };

  try {
    if (kind === "group") {
      await prisma.skillGroup.update({
        where: { id },
        data: { isActive: Boolean(value) },
      });
    } else {
      await prisma.skillCategory.update({
        where: { id },
        data: { isActive: Boolean(value) },
      });
    }
    revalidateSkillPaths();
    return { ok: true };
  } catch (error) {
    console.error("setTaxonomyFlagAction error:", error);
    return { ok: false, error: "Gagal mengubah status taksonomi." };
  }
}

export async function reorderSkillGroupsAction(
  orderedIds: string[]
): Promise<ReorderResult> {
  const authError = await requireUser();
  if (authError) return { ok: false, error: authError };

  try {
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.skillGroup.updateMany({
          where: { id },
          data: { sortOrder: index },
        })
      )
    );
    revalidateSkillPaths();
    return { ok: true };
  } catch (error) {
    console.error("reorderSkillGroupsAction error:", error);
    return { ok: false, error: "Gagal menyimpan urutan group." };
  }
}

export async function reorderSkillCategoriesAction(
  orderedIds: string[]
): Promise<ReorderResult> {
  const authError = await requireUser();
  if (authError) return { ok: false, error: authError };

  try {
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.skillCategory.updateMany({
          where: { id },
          data: { sortOrder: index },
        })
      )
    );
    revalidateSkillPaths();
    return { ok: true };
  } catch (error) {
    console.error("reorderSkillCategoriesAction error:", error);
    return { ok: false, error: "Gagal menyimpan urutan kategori." };
  }
}
