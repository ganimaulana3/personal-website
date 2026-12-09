"use server";

import { getCurrentUser } from "@/lib/auth/dal";
import { prisma } from "@/lib/prisma";
import { locales, type Locale } from "@/lib/i18n";
import {
  DEFAULT_TIMELINE_LOCALE,
  toTimelineItemData,
  type TimelineType,
} from "@/lib/timeline";
import { revalidateTimelinePaths } from "@/lib/timeline-revalidate";
import type {
  CreateTimelineResult,
  DeleteTimelineResult,
  ReorderTimelineResult,
  SaveTimelineResult,
  TimelineItemPayload,
} from "./types";

const NON_DEFAULT_LOCALES = locales.filter(
  (l) => l !== DEFAULT_TIMELINE_LOCALE
);

function toNullable(value: string | null | undefined): string | null {
  const trimmed = (value ?? "").trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function createTimelineItemAction(
  type: TimelineType
): Promise<CreateTimelineResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Sesi Anda telah berakhir. Silakan login kembali." };
  }

  try {
    const category =
      (await prisma.timelineCategory.findUnique({
        where: { slug: type },
        select: { id: true, slug: true },
      })) ??
      (await prisma.timelineCategory.findFirst({
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        select: { id: true, slug: true },
      }));

    if (!category) {
      return { ok: false, error: "Belum ada kategori timeline. Buat kategori terlebih dahulu." };
    }

    const last = await prisma.timelineItem.findFirst({
      where: { type: category.slug },
      orderBy: { sortOrder: "desc" },
      select: { sortOrder: true },
    });

    const created = await prisma.timelineItem.create({
      data: {
        type: category.slug,
        categoryId: category.id,
        year: "",
        title: "Untitled",
        subtitle: null,
        description: null,
        certificateUrl: null,
        sortOrder: (last?.sortOrder ?? -1) + 1,
      },
      include: { translations: true },
    });

    revalidateTimelinePaths();
    return { ok: true, item: toTimelineItemData(created) };
  } catch (error) {
    console.error("createTimelineItemAction error:", error);
    return { ok: false, error: "Gagal membuat item timeline baru." };
  }
}

export async function saveTimelineItemAction(
  payload: TimelineItemPayload
): Promise<SaveTimelineResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Sesi Anda telah berakhir. Silakan login kembali." };
  }

  const fieldErrors: NonNullable<
    Extract<SaveTimelineResult, { ok: false }>["fieldErrors"]
  > = {};

  const category = await prisma.timelineCategory.findUnique({
    where: { slug: payload.type },
    select: { id: true, slug: true },
  });
  if (!category) {
    fieldErrors.type = "Kategori item tidak valid.";
  }

  const year = payload.year.trim();
  if (!year) fieldErrors.year = "Year wajib diisi.";

  const title = payload.title.trim();
  if (!title) fieldErrors.title = "Judul (locale default) wajib diisi.";

  if (Object.keys(fieldErrors).length > 0 || !category) {
    return {
      ok: false,
      error: "Mohon perbaiki field yang ditandai.",
      fieldErrors,
    };
  }

  try {
    const saved = await prisma.$transaction(
      async (tx) => {
        const existing = await tx.timelineItem.findUnique({
          where: { id: payload.id },
          select: { type: true, sortOrder: true },
        });
        if (!existing) throw new Error("ITEM_NOT_FOUND");

        const typeChanged = existing.type !== category.slug;
        const data: {
          type: string;
          categoryId: string;
          year: string;
          title: string;
          subtitle: string | null;
          description: string | null;
          certificateUrl: string | null;
          sortOrder?: number;
        } = {
          type: category.slug,
          categoryId: category.id,
          year,
          title,
          subtitle: toNullable(payload.subtitle),
          description: toNullable(payload.description),
          certificateUrl: toNullable(payload.certificateUrl),
        };

        // Pindah kategori → taruh di akhir urutan tipe baru
        if (typeChanged) {
          const last = await tx.timelineItem.findFirst({
            where: { type: category.slug, id: { not: payload.id } },
            orderBy: { sortOrder: "desc" },
            select: { sortOrder: true },
          });
          data.sortOrder = (last?.sortOrder ?? -1) + 1;
        }

        const item = await tx.timelineItem.update({
          where: { id: payload.id },
          data,
        });

        for (const locale of NON_DEFAULT_LOCALES) {
          const t = payload.translations[locale];
          const translationData = {
            title: toNullable(t?.title),
            subtitle: toNullable(t?.subtitle),
            description: toNullable(t?.description),
          };
          const hasContent = Boolean(
            translationData.title ||
              translationData.subtitle ||
              translationData.description
          );

          if (!hasContent) {
            await tx.timelineItemTranslation.deleteMany({
              where: { timelineItemId: item.id, locale: locale as Locale },
            });
            continue;
          }

          await tx.timelineItemTranslation.upsert({
            where: {
              timelineItemId_locale: {
                timelineItemId: item.id,
                locale: locale as Locale,
              },
            },
            create: {
              timelineItemId: item.id,
              locale: locale as Locale,
              ...translationData,
            },
            update: translationData,
          });
        }

        return tx.timelineItem.findUniqueOrThrow({
          where: { id: item.id },
          include: { translations: true },
        });
      },
      { timeout: 15000, maxWait: 10000 }
    );

    revalidateTimelinePaths();

    return {
      ok: true,
      message: "Item timeline berhasil disimpan.",
      item: toTimelineItemData(saved),
    };
  } catch (error) {
    if (error instanceof Error && error.message === "ITEM_NOT_FOUND") {
      return { ok: false, error: "Item tidak ditemukan. Muat ulang halaman." };
    }
    console.error("saveTimelineItemAction error:", error);
    return { ok: false, error: "Terjadi kesalahan saat menyimpan item." };
  }
}

export async function deleteTimelineItemAction(
  id: string
): Promise<DeleteTimelineResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Sesi Anda telah berakhir. Silakan login kembali." };
  }

  try {
    await prisma.timelineItem.delete({ where: { id } });
    revalidateTimelinePaths();
    return { ok: true };
  } catch (error) {
    console.error("deleteTimelineItemAction error:", error);
    return { ok: false, error: "Gagal menghapus item timeline." };
  }
}

export async function reorderTimelineItemsAction(
  type: TimelineType,
  orderedIds: string[]
): Promise<ReorderTimelineResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Sesi Anda telah berakhir. Silakan login kembali." };
  }

  try {
    const category = await prisma.timelineCategory.findUnique({
      where: { slug: type },
      select: { slug: true },
    });
    if (!category) {
      return { ok: false, error: "Kategori tidak ditemukan." };
    }

    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.timelineItem.updateMany({
          where: { id, type: category.slug },
          data: { sortOrder: index },
        })
      )
    );

    revalidateTimelinePaths();
    return { ok: true };
  } catch (error) {
    console.error("reorderTimelineItemsAction error:", error);
    return { ok: false, error: "Gagal menyimpan urutan item." };
  }
}
