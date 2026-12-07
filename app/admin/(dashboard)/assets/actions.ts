"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getCurrentUser } from "@/lib/auth/dal";
import { prisma } from "@/lib/prisma";
import { locales, type Locale } from "@/lib/i18n";
import {
  ASSET_TYPES,
  DEFAULT_ASSET_LOCALE,
  toAssetData,
  type AssetRecord,
} from "@/lib/assets";
import { slugify } from "@/components/admin/projects/slugify";
import type {
  CreateAssetResult,
  DeleteAssetResult,
  FlagAssetResult,
  ReorderAssetsResult,
  SaveAssetResult,
  AssetPayload,
} from "./types";

const NON_DEFAULT_LOCALES = locales.filter(
  (l) => l !== DEFAULT_ASSET_LOCALE
);

const LICENSES = ["", "free", "cc-by", "cc-by-nc", "personal"] as const;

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

function parseTags(value: string): string[] {
  return [
    ...new Set(
      value
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    ),
  ];
}

function parseFileSizeMb(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const mb = Number(trimmed);
  if (!Number.isFinite(mb) || mb < 0) return null;
  return Math.round(mb * 1024 * 1024);
}

async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  const root = slugify(base) || "asset";
  let candidate = root;
  let i = 1;
  while (true) {
    const existing = await prisma.asset.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || existing.id === excludeId) return candidate;
    i += 1;
    candidate = `${root}-${i}`;
  }
}

function revalidateAssetPaths() {
  updateTag("assets");
  revalidatePath("/admin/assets");
  revalidatePath("/assets");
}

async function requireUser() {
  const user = await getCurrentUser();
  return user ? null : UNAUTHORIZED;
}

export async function createAssetAction(): Promise<CreateAssetResult> {
  const authError = await requireUser();
  if (authError) return { ok: false, error: authError };

  try {
    const last = await prisma.asset.findFirst({
      orderBy: { sortOrder: "desc" },
      select: { sortOrder: true },
    });
    const slug = await uniqueSlug("asset");

    const created = await prisma.asset.create({
      data: {
        slug,
        type: "preset",
        title: "Untitled",
        description: null,
        fileUrl: "https://",
        sortOrder: (last?.sortOrder ?? -1) + 1,
      },
      include: { translations: true },
    });

    revalidateAssetPaths();
    return { ok: true, asset: toAssetData(created as AssetRecord) };
  } catch (error) {
    console.error("createAssetAction error:", error);
    return { ok: false, error: "Gagal membuat aset baru." };
  }
}

export async function saveAssetAction(
  payload: AssetPayload
): Promise<SaveAssetResult> {
  const authError = await requireUser();
  if (authError) return { ok: false, error: authError };

  const fieldErrors: NonNullable<
    Extract<SaveAssetResult, { ok: false }>["fieldErrors"]
  > = {};

  const title = payload.title.trim();
  if (!title) fieldErrors.title = "Judul (locale default) wajib diisi.";

  if (!(ASSET_TYPES as readonly string[]).includes(payload.type)) {
    fieldErrors.type = "Tipe aset tidak valid.";
  }

  const slug = slugify(payload.slug) || slugify(title) || "asset";
  if (!slug) fieldErrors.slug = "Slug tidak valid.";

  const fileUrl = payload.fileUrl.trim();
  if (!fileUrl) fieldErrors.fileUrl = "URL file wajib diisi.";
  else if (!isValidUrl(fileUrl))
    fieldErrors.fileUrl = "URL file harus berupa tautan http/https yang valid.";

  const fileSizeMb = payload.fileSizeMb.trim();
  if (fileSizeMb && parseFileSizeMb(fileSizeMb) === null) {
    fieldErrors.fileSizeMb = "Ukuran file harus berupa angka (MB).";
  }

  const previewUrl = toNullable(payload.previewUrl);
  if (previewUrl && !isValidUrl(previewUrl)) {
    fieldErrors.previewUrl = "URL preview harus berupa tautan http/https.";
  }

  const license = toNullable(payload.license);
  if (license && !(LICENSES as readonly string[]).includes(license)) {
    fieldErrors.license = "Lisensi tidak dikenal.";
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
      const existing = await tx.asset.findUnique({
        where: { id: payload.id },
        select: { id: true },
      });
      if (!existing) throw new Error("ASSET_NOT_FOUND");

      const slugTaken = await tx.asset.findUnique({
        where: { slug },
        select: { id: true },
      });
      if (slugTaken && slugTaken.id !== payload.id) {
        throw new Error("SLUG_TAKEN");
      }

      const asset = await tx.asset.update({
        where: { id: payload.id },
        data: {
          slug,
          type: payload.type,
          category: toNullable(payload.category),
          title,
          description: toNullable(payload.description),
          fileUrl,
          fileName: toNullable(payload.fileName),
          fileSize: parseFileSizeMb(fileSizeMb),
          mimeType: null,
          previewUrl,
          tags: parseTags(payload.tags),
          license,
          isFeatured: Boolean(payload.isFeatured),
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
          await tx.assetTranslation.deleteMany({
            where: { assetId: asset.id, locale: locale as Locale },
          });
          continue;
        }

        await tx.assetTranslation.upsert({
          where: {
            assetId_locale: {
              assetId: asset.id,
              locale: locale as Locale,
            },
          },
          create: {
            assetId: asset.id,
            locale: locale as Locale,
            ...translationData,
          },
          update: translationData,
        });
      }

      return tx.asset.findUniqueOrThrow({
        where: { id: asset.id },
        include: { translations: true },
      });
    }, { timeout: 15000, maxWait: 10000 });

    revalidateAssetPaths();
    return {
      ok: true,
      message: "Aset berhasil disimpan.",
      asset: toAssetData(saved as AssetRecord),
    };
  } catch (error) {
    if (error instanceof Error && error.message === "ASSET_NOT_FOUND") {
      return { ok: false, error: "Aset tidak ditemukan. Muat ulang halaman." };
    }
    if (error instanceof Error && error.message === "SLUG_TAKEN") {
      return {
        ok: false,
        error: "Slug sudah dipakai aset lain.",
        fieldErrors: { slug: "Slug sudah dipakai aset lain." },
      };
    }
    console.error("saveAssetAction error:", error);
    return { ok: false, error: "Terjadi kesalahan saat menyimpan aset." };
  }
}

export async function deleteAssetAction(id: string): Promise<DeleteAssetResult> {
  const authError = await requireUser();
  if (authError) return { ok: false, error: authError };

  try {
    await prisma.asset.delete({ where: { id } });
    revalidateAssetPaths();
    return { ok: true };
  } catch (error) {
    console.error("deleteAssetAction error:", error);
    return { ok: false, error: "Gagal menghapus aset." };
  }
}

export async function setAssetActiveAction(
  id: string,
  value: boolean
): Promise<FlagAssetResult> {
  const authError = await requireUser();
  if (authError) return { ok: false, error: authError };

  try {
    await prisma.asset.update({
      where: { id },
      data: { isActive: Boolean(value) },
    });
    revalidateAssetPaths();
    return { ok: true };
  } catch (error) {
    console.error("setAssetActiveAction error:", error);
    return { ok: false, error: "Gagal mengubah status aset." };
  }
}

export async function reorderAssetAction(
  orderedIds: string[]
): Promise<ReorderAssetsResult> {
  const authError = await requireUser();
  if (authError) return { ok: false, error: authError };

  try {
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.asset.updateMany({
          where: { id },
          data: { sortOrder: index },
        })
      )
    );
    revalidateAssetPaths();
    return { ok: true };
  } catch (error) {
    console.error("reorderAssetAction error:", error);
    return { ok: false, error: "Gagal menyimpan urutan aset." };
  }
}
