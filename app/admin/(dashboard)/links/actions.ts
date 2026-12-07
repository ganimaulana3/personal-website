"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getCurrentUser } from "@/lib/auth/dal";
import { prisma } from "@/lib/prisma";
import { locales, type Locale } from "@/lib/i18n";
import {
  DEFAULT_LINK_LOCALE,
  LINK_ICON_KEYS,
  toLinkItemData,
  type LinkItemRecord,
} from "@/lib/links";
import { isSkillIconKey } from "@/components/skills/skillIconKeys";
import type {
  CreateLinkResult,
  DeleteLinkResult,
  FlagLinkResult,
  ReorderLinksResult,
  SaveLinkResult,
  LinkItemPayload,
} from "./types";

const NON_DEFAULT_LOCALES = locales.filter(
  (l) => l !== DEFAULT_LINK_LOCALE
);

const UNAUTHORIZED = "Sesi Anda telah berakhir. Silakan login kembali.";

function toNullable(value: string | null | undefined): string | null {
  const trimmed = (value ?? "").trim();
  return trimmed.length > 0 ? trimmed : null;
}

function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function revalidateLinkPaths() {
  updateTag("link-items");
  revalidatePath("/admin/links");
  revalidatePath("/links");
}

async function requireUser() {
  const user = await getCurrentUser();
  return user ? null : UNAUTHORIZED;
}

export async function createLinkItemAction(): Promise<CreateLinkResult> {
  const authError = await requireUser();
  if (authError) return { ok: false, error: authError };

  try {
    const last = await prisma.linkItem.findFirst({
      orderBy: { sortOrder: "desc" },
      select: { sortOrder: true },
    });

    const created = await prisma.linkItem.create({
      data: {
        title: "Untitled",
        url: "https://",
        description: null,
        iconKey: "globe",
        sortOrder: (last?.sortOrder ?? -1) + 1,
      },
      include: { translations: true },
    });

    revalidateLinkPaths();
    return { ok: true, item: toLinkItemData(created as LinkItemRecord) };
  } catch (error) {
    console.error("createLinkItemAction error:", error);
    return { ok: false, error: "Gagal membuat link baru." };
  }
}

export async function saveLinkItemAction(
  payload: LinkItemPayload
): Promise<SaveLinkResult> {
  const authError = await requireUser();
  if (authError) return { ok: false, error: authError };

  const fieldErrors: NonNullable<
    Extract<SaveLinkResult, { ok: false }>["fieldErrors"]
  > = {};

  const title = payload.title.trim();
  if (!title) fieldErrors.title = "Judul (locale default) wajib diisi.";

  const url = payload.url.trim();
  if (!url) fieldErrors.url = "URL wajib diisi.";
  else if (!isValidUrl(url))
    fieldErrors.url = "URL harus berupa tautan http/https yang valid.";

  const iconKey = toNullable(payload.iconKey);
  if (
    iconKey &&
    !(LINK_ICON_KEYS as readonly string[]).includes(iconKey) &&
    !isSkillIconKey(iconKey)
  ) {
    fieldErrors.iconKey = "Icon key tidak dikenal.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: "Mohon perbaiki field yang ditandai.",
      fieldErrors,
    };
  }

  try {
    const saved = await prisma.$transaction(async (tx) => {
      const existing = await tx.linkItem.findUnique({
        where: { id: payload.id },
        select: { id: true },
      });
      if (!existing) throw new Error("LINK_NOT_FOUND");

      const item = await tx.linkItem.update({
        where: { id: payload.id },
        data: {
          title,
          url,
          description: toNullable(payload.description),
          iconKey,
          isActive: Boolean(payload.isActive),
        },
      });

      for (const locale of NON_DEFAULT_LOCALES) {
        const t = payload.translations[locale];
        const translationData = {
          title: toNullable(t?.title),
          description: toNullable(t?.description),
        };
        const hasContent = Boolean(
          translationData.title || translationData.description
        );

        if (!hasContent) {
          await tx.linkItemTranslation.deleteMany({
            where: { linkItemId: item.id, locale: locale as Locale },
          });
          continue;
        }

        await tx.linkItemTranslation.upsert({
          where: {
            linkItemId_locale: {
              linkItemId: item.id,
              locale: locale as Locale,
            },
          },
          create: {
            linkItemId: item.id,
            locale: locale as Locale,
            ...translationData,
          },
          update: translationData,
        });
      }

      return tx.linkItem.findUniqueOrThrow({
        where: { id: item.id },
        include: { translations: true },
      });
    }, { timeout: 15000, maxWait: 10000 });

    revalidateLinkPaths();
    return {
      ok: true,
      message: "Link berhasil disimpan.",
      item: toLinkItemData(saved as LinkItemRecord),
    };
  } catch (error) {
    if (error instanceof Error && error.message === "LINK_NOT_FOUND") {
      return { ok: false, error: "Link tidak ditemukan. Muat ulang halaman." };
    }
    console.error("saveLinkItemAction error:", error);
    return { ok: false, error: "Terjadi kesalahan saat menyimpan link." };
  }
}

export async function deleteLinkItemAction(
  id: string
): Promise<DeleteLinkResult> {
  const authError = await requireUser();
  if (authError) return { ok: false, error: authError };

  try {
    await prisma.linkItem.delete({ where: { id } });
    revalidateLinkPaths();
    return { ok: true };
  } catch (error) {
    console.error("deleteLinkItemAction error:", error);
    return { ok: false, error: "Gagal menghapus link." };
  }
}

export async function setLinkItemActiveAction(
  id: string,
  value: boolean
): Promise<FlagLinkResult> {
  const authError = await requireUser();
  if (authError) return { ok: false, error: authError };

  try {
    await prisma.linkItem.update({
      where: { id },
      data: { isActive: Boolean(value) },
    });
    revalidateLinkPaths();
    return { ok: true };
  } catch (error) {
    console.error("setLinkItemActiveAction error:", error);
    return { ok: false, error: "Gagal mengubah status link." };
  }
}

export async function reorderLinkItemsAction(
  orderedIds: string[]
): Promise<ReorderLinksResult> {
  const authError = await requireUser();
  if (authError) return { ok: false, error: authError };

  try {
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.linkItem.updateMany({
          where: { id },
          data: { sortOrder: index },
        })
      )
    );
    revalidateLinkPaths();
    return { ok: true };
  } catch (error) {
    console.error("reorderLinkItemsAction error:", error);
    return { ok: false, error: "Gagal menyimpan urutan link." };
  }
}
