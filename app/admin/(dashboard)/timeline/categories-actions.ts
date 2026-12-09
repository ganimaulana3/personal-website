"use server";

import { getCurrentUser } from "@/lib/auth/dal";
import { prisma } from "@/lib/prisma";
import { locales } from "@/lib/i18n";
import { DEFAULT_TIMELINE_LOCALE, toTimelineCategoryData } from "@/lib/timeline";
import { isValidTimelineIcon } from "@/lib/timeline-icons";
import { revalidateTimelinePaths } from "@/lib/timeline-revalidate";
import type {
  DeleteCategoryResult,
  ReorderCategoriesResult,
  SaveCategoryResult,
  TimelineCategoryPayload,
} from "./types";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function validateCategoryPayload(payload: TimelineCategoryPayload): {
  slug: string;
  icon: string;
  fieldErrors: Partial<Record<"slug" | "icon" | "label", string>>;
} {
  const fieldErrors: Partial<Record<"slug" | "icon" | "label", string>> = {};
  const slug = normalizeSlug(payload.slug);

  if (!slug || !SLUG_REGEX.test(slug)) {
    fieldErrors.slug =
      "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung (-).";
  }

  const icon = payload.icon.trim();
  if (!isValidTimelineIcon(icon)) {
    fieldErrors.icon = "Icon tidak valid.";
  }

  const defaultLabel = (payload.labels[DEFAULT_TIMELINE_LOCALE] ?? "").trim();
  if (!defaultLabel) {
    fieldErrors.label = `Label (${DEFAULT_TIMELINE_LOCALE.toUpperCase()}) wajib diisi.`;
  }

  return { slug, icon, fieldErrors };
}

export async function createCategoryAction(
  payload: TimelineCategoryPayload
): Promise<SaveCategoryResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Sesi Anda telah berakhir. Silakan login kembali." };
  }

  const { slug, icon, fieldErrors } = validateCategoryPayload(payload);
  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: "Mohon perbaiki field yang ditandai.",
      fieldErrors,
    };
  }

  try {
    const existing = await prisma.timelineCategory.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (existing) {
      return {
        ok: false,
        error: "Slug kategori sudah digunakan.",
        fieldErrors: { slug: "Slug ini sudah dipakai kategori lain." },
      };
    }

    const last = await prisma.timelineCategory.findFirst({
      orderBy: { sortOrder: "desc" },
      select: { sortOrder: true },
    });

    const translationsToCreate = locales
      .map((locale) => ({
        locale,
        label: (payload.labels[locale] ?? "").trim(),
      }))
      .filter((t) => t.label.length > 0);

    const created = await prisma.timelineCategory.create({
      data: {
        slug,
        icon,
        showCertificate: Boolean(payload.showCertificate),
        sortOrder: (last?.sortOrder ?? -1) + 1,
        translations: {
          create: translationsToCreate,
        },
      },
      include: { translations: true },
    });

    revalidateTimelinePaths();
    return { ok: true, category: toTimelineCategoryData(created) };
  } catch (error) {
    console.error("createCategoryAction error:", error);
    return { ok: false, error: "Gagal membuat kategori baru." };
  }
}

export async function saveCategoryAction(
  id: string,
  payload: TimelineCategoryPayload
): Promise<SaveCategoryResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Sesi Anda telah berakhir. Silakan login kembali." };
  }

  const { slug, icon, fieldErrors } = validateCategoryPayload(payload);
  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: "Mohon perbaiki field yang ditandai.",
      fieldErrors,
    };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const current = await tx.timelineCategory.findUnique({
        where: { id },
        select: { id: true, slug: true },
      });
      if (!current) throw new Error("CATEGORY_NOT_FOUND");

      if (current.slug !== slug) {
        const conflict = await tx.timelineCategory.findUnique({
          where: { slug },
          select: { id: true },
        });
        if (conflict) throw new Error("SLUG_CONFLICT");
      }

      await tx.timelineCategory.update({
        where: { id },
        data: {
          slug,
          icon,
          showCertificate: Boolean(payload.showCertificate),
        },
      });

      // Sinkronkan TimelineItem.type jika slug berubah
      if (current.slug !== slug) {
        await tx.timelineItem.updateMany({
          where: {
            OR: [{ categoryId: id }, { type: current.slug }],
          },
          data: { type: slug, categoryId: id },
        });
      }

      for (const locale of locales) {
        const label = (payload.labels[locale] ?? "").trim();
        if (!label) {
          await tx.timelineCategoryTranslation.deleteMany({
            where: { categoryId: id, locale },
          });
          continue;
        }
        await tx.timelineCategoryTranslation.upsert({
          where: {
            categoryId_locale: { categoryId: id, locale },
          },
          create: { categoryId: id, locale, label },
          update: { label },
        });
      }

      const saved = await tx.timelineCategory.findUniqueOrThrow({
        where: { id },
        include: { translations: true },
      });

      return { saved, previousSlug: current.slug };
    });

    revalidateTimelinePaths();
    return {
      ok: true,
      category: toTimelineCategoryData(result.saved),
      previousSlug: result.previousSlug,
    };
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "CATEGORY_NOT_FOUND") {
        return { ok: false, error: "Kategori tidak ditemukan." };
      }
      if (error.message === "SLUG_CONFLICT") {
        return {
          ok: false,
          error: "Slug kategori sudah digunakan.",
          fieldErrors: { slug: "Slug ini sudah dipakai kategori lain." },
        };
      }
    }
    console.error("saveCategoryAction error:", error);
    return { ok: false, error: "Gagal menyimpan perubahan kategori." };
  }
}

export async function deleteCategoryAction(
  id: string
): Promise<DeleteCategoryResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Sesi Anda telah berakhir. Silakan login kembali." };
  }

  try {
    const category = await prisma.timelineCategory.findUnique({
      where: { id },
      select: { id: true, slug: true },
    });
    if (!category) {
      return { ok: false, error: "Kategori tidak ditemukan." };
    }

    const itemCount = await prisma.timelineItem.count({
      where: {
        OR: [{ categoryId: id }, { type: category.slug }],
      },
    });
    if (itemCount > 0) {
      return {
        ok: false,
        error: `Kategori masih dipakai oleh ${itemCount} item. Pindahkan atau hapus item tersebut terlebih dahulu.`,
      };
    }

    await prisma.timelineCategory.delete({ where: { id } });
    revalidateTimelinePaths();
    return { ok: true };
  } catch (error) {
    console.error("deleteCategoryAction error:", error);
    return { ok: false, error: "Gagal menghapus kategori." };
  }
}

export async function reorderCategoriesAction(
  orderedIds: string[]
): Promise<ReorderCategoriesResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Sesi Anda telah berakhir. Silakan login kembali." };
  }

  try {
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.timelineCategory.updateMany({
          where: { id },
          data: { sortOrder: index },
        })
      )
    );

    revalidateTimelinePaths();
    return { ok: true };
  } catch (error) {
    console.error("reorderCategoriesAction error:", error);
    return { ok: false, error: "Gagal menyimpan urutan kategori." };
  }
}
