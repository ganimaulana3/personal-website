"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/dal";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/components/admin/projects/slugify";
import {
  PROJECT_TRANSLATION_LOCALES,
  toFeatureTranslationsMap,
  toProjectTranslationsMap,
  type ProjectCategory,
  type ProjectFeatureInput,
  type ProjectFormPayload,
  type ProjectImageInput,
  type SaveProjectResult,
} from "./types";

const CATEGORIES: ProjectCategory[] = ["web", "mobile", "others"];
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const IMAGE_KINDS = new Set(["mockup", "gallery"]);
const FEATURE_KINDS = new Set(["feature", "contribution"]);

function toNullable(value: string | null | undefined): string | null {
  const trimmed = (value ?? "").trim();
  return trimmed.length > 0 ? trimmed : null;
}

function isValidUrl(value: string): boolean {
  // Path lokal hasil upload (/uploads/...) dianggap valid
  if (value.startsWith("/")) return true;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function validatePayload(payload: ProjectFormPayload) {
  const fieldErrors: NonNullable<SaveProjectResult["fieldErrors"]> = {};

  const title = payload.title.trim();
  if (!title) fieldErrors.title = "Judul wajib diisi.";

  const slug = payload.slug.trim().toLowerCase();
  if (!slug) fieldErrors.slug = "Slug wajib diisi.";
  else if (!SLUG_REGEX.test(slug))
    fieldErrors.slug = "Slug hanya boleh huruf kecil, angka, dan tanda hubung.";

  const description = payload.description.trim();
  if (!description) fieldErrors.description = "Deskripsi wajib diisi.";

  if (!CATEGORIES.includes(payload.category)) {
    fieldErrors.category = "Kategori tidak valid.";
  }

  for (const [key, value] of [
    ["link", payload.link],
    ["videoUrl", payload.videoUrl],
    ["thumbnail", payload.thumbnail],
  ] as const) {
    const trimmed = value.trim();
    if (trimmed && !isValidUrl(trimmed)) {
      return {
        ok: false as const,
        error: `Format URL tidak valid pada field ${key}.`,
      };
    }
  }

  const images = payload.images.filter((img) => img.url.trim().length > 0);
  const tags = payload.tags.filter((t) => t.name.trim().length > 0);
  const features = payload.features.filter((f) => f.text.trim().length > 0);

  const seenTagNames = new Set<string>();
  for (const tag of tags) {
    const key = tag.name.trim().toLowerCase();
    if (seenTagNames.has(key)) {
      return { ok: false as const, error: `Tag "${tag.name.trim()}" duplikat.` };
    }
    seenTagNames.add(key);
  }

  return {
    ok: true as const,
    title,
    slug,
    description,
    images,
    tags,
    features,
    fieldErrors: Object.keys(fieldErrors).length ? fieldErrors : undefined,
  };
}

function cleanImages(images: ProjectImageInput[]) {
  return images
    .filter((img) => img.url.trim().length > 0)
    .map((img, index) => ({
      id: img.id,
      url: img.url.trim(),
      alt: toNullable(img.alt),
      kind: IMAGE_KINDS.has(img.kind) ? img.kind : "gallery",
      sortOrder: index,
    }));
}

function cleanFeatureImages(images: ProjectFeatureInput["images"]) {
  return (images ?? [])
    .filter((img) => img.url.trim().length > 0)
    .map((img, index) => ({
      id: img.id,
      url: img.url.trim(),
      alt: toNullable(img.alt),
      showInGallery: Boolean(img.showInGallery),
      sortOrder: index,
    }));
}

function cleanFeatures(features: ProjectFeatureInput[]) {
  return features
    .map((f, index) => ({
      id: f.id,
      text: f.text.trim(),
      kind: FEATURE_KINDS.has(f.kind) ? f.kind : "feature",
      categoryId: f.categoryId ?? null,
      sortOrder: index,
      translations: f.translations,
      images: cleanFeatureImages(f.images),
    }))
    .filter((f) => f.text.length > 0);
}

export async function saveProjectAction(
  payload: ProjectFormPayload
): Promise<SaveProjectResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Sesi Anda telah berakhir. Silakan login kembali." };
  }

  const v = validatePayload(payload);
  if (!v.ok) return v;
  if (v.fieldErrors) {
    return { ok: false, error: "Mohon perbaiki field yang ditandai.", fieldErrors: v.fieldErrors };
  }

  const images = cleanImages(v.images);
  const tags = payload.tags
    .map((t) => ({
      id: t.id,
      name: t.name.trim(),
      color: /^#[0-9a-fA-F]{6}$/.test(t.color.trim()) ? t.color.trim() : null,
    }))
    .filter((t) => t.name.length > 0);
  const dedupedTags = tags.filter((t, i) => {
    const key = t.name.toLowerCase();
    return tags.findIndex((x) => x.name.toLowerCase() === key) === i;
  });
  const features = cleanFeatures(v.features);

  // Validasi categoryId terhadap kategori yang ada
  const validCategoryIds = new Set(
    (
      await prisma.projectFeatureCategory.findMany({ select: { id: true } })
    ).map((c) => c.id)
  );
  for (const f of features) {
    if (f.categoryId && !validCategoryIds.has(f.categoryId)) {
      f.categoryId = null;
    }
  }

  const projectData = {
    slug: v.slug,
    title: v.title,
    description: v.description,
    category: payload.category,
    thumbnail: toNullable(payload.thumbnail),
    link: toNullable(payload.link),
    featured: Boolean(payload.featured),
    videoUrl: toNullable(payload.videoUrl),
    videoDuration: toNullable(payload.videoDuration),
    startDate: toNullable(payload.startDate),
    role: toNullable(payload.role),
    isPublished: Boolean(payload.isPublished),
    sortOrder: Number.isFinite(payload.sortOrder) ? payload.sortOrder : 0,
  };

  let previousSlug: string | null = null;

  try {
    const saved = await prisma.$transaction(async (tx) => {
      const slugConflict = await tx.project.findFirst({
        where: { slug: v.slug, ...(payload.id ? { id: { not: payload.id } } : {}) },
        select: { id: true },
      });
      if (slugConflict) {
        throw new Error("SLUG_TAKEN");
      }

      if (payload.id) {
        previousSlug =
          (
            await tx.project.findUnique({
              where: { id: payload.id },
              select: { slug: true },
            })
          )?.slug ?? null;
      }

      let projectId: string;
      if (payload.id) {
        const updated = await tx.project.update({
          where: { id: payload.id },
          data: projectData,
        });
        projectId = updated.id;
      } else {
        const created = await tx.project.create({ data: projectData });
        projectId = created.id;
      }

      // Images
      await tx.projectImage.deleteMany({
        where: { projectId, ...(images.some((i) => i.id) ? { id: { notIn: images.map((i) => i.id!).filter(Boolean) } } : {}) },
      });
      for (const img of images) {
        const data = { url: img.url, alt: img.alt, kind: img.kind, sortOrder: img.sortOrder };
        if (img.id) {
          await tx.projectImage.update({ where: { id: img.id }, data });
        } else {
          await tx.projectImage.create({ data: { ...data, projectId } });
        }
      }

      // Tags
      const tagIds = dedupedTags.map((t) => t.id).filter((x): x is string => Boolean(x));
      await tx.projectTag.deleteMany({
        where: { projectId, ...(tagIds.length ? { id: { notIn: tagIds } } : {}) },
      });
      for (const tag of dedupedTags) {
        const data = { name: tag.name, color: tag.color };
        if (tag.id) {
          await tx.projectTag.update({ where: { id: tag.id }, data });
        } else {
          await tx.projectTag.create({ data: { ...data, projectId } });
        }
      }

      // Features
      const keptFeatureIds = features.map((f) => f.id).filter((x): x is string => Boolean(x));
      await tx.projectFeature.deleteMany({
        where: { projectId, ...(keptFeatureIds.length ? { id: { notIn: keptFeatureIds } } : {}) },
      });
      for (const f of features) {
        const data = {
          text: f.text,
          kind: f.kind,
          categoryId: f.categoryId,
          sortOrder: f.sortOrder,
        };
        let featureId: string;
        if (f.id) {
          const updated = await tx.projectFeature.update({
            where: { id: f.id },
            data,
          });
          featureId = updated.id;
        } else {
          const created = await tx.projectFeature.create({
            data: { ...data, projectId },
          });
          featureId = created.id;
        }

        // Feature images
        const keptImageIds = f.images.map((i) => i.id).filter((x): x is string => Boolean(x));
        await tx.projectFeatureImage.deleteMany({
          where: {
            featureId,
            ...(keptImageIds.length ? { id: { notIn: keptImageIds } } : {}),
          },
        });
        for (const img of f.images) {
          const imgData = {
            url: img.url,
            alt: img.alt,
            showInGallery: img.showInGallery,
            sortOrder: img.sortOrder,
          };
          if (img.id) {
            await tx.projectFeatureImage.update({
              where: { id: img.id },
              data: imgData,
            });
          } else {
            await tx.projectFeatureImage.create({
              data: { ...imgData, featureId },
            });
          }
        }

        await Promise.all(
          PROJECT_TRANSLATION_LOCALES.map(async (locale) => {
            const text = f.translations?.[locale]?.trim();
            if (!text) {
              await tx.projectFeatureTranslation.deleteMany({
                where: { featureId, locale },
              });
              return;
            }
            await tx.projectFeatureTranslation.upsert({
              where: { featureId_locale: { featureId, locale } },
              create: { featureId, locale, text },
              update: { text },
            });
          })
        );
      }

      await Promise.all(
        PROJECT_TRANSLATION_LOCALES.map(async (locale) => {
          const t = payload.translations?.[locale];
          const data = {
            title: toNullable(t?.title),
            description: toNullable(t?.description),
            role: toNullable(t?.role),
            startDate: toNullable(t?.startDate),
          };
          const hasContent = Boolean(
            data.title || data.description || data.role || data.startDate
          );
          if (!hasContent) {
            await tx.projectTranslation.deleteMany({
              where: { projectId, locale },
            });
            return;
          }
          await tx.projectTranslation.upsert({
            where: { projectId_locale: { projectId, locale } },
            create: { projectId, locale, ...data },
            update: data,
          });
        })
      );

      return tx.project.findUniqueOrThrow({
        where: { id: projectId },
        include: {
          images: true,
          tags: true,
          translations: true,
          features: {
            include: {
              translations: true,
              images: true,
              category: true,
            },
          },
        },
      });
    }, { timeout: 20000, maxWait: 10000 });

    updateTag("projects");
    revalidatePath("/admin/projects");
    revalidatePath(`/admin/projects/${saved.id}`);
    revalidatePath("/projects");
    revalidatePath(`/projects/${saved.slug}`);
    if (previousSlug && previousSlug !== saved.slug) {
      revalidatePath(`/projects/${previousSlug}`);
    }

    return {
      ok: true,
      message: "Project berhasil disimpan.",
      project: {
        id: saved.id,
        slug: saved.slug,
        title: saved.title,
        description: saved.description,
        category: saved.category as ProjectCategory,
        thumbnail: saved.thumbnail ?? "",
        link: saved.link ?? "",
        featured: saved.featured,
        videoUrl: saved.videoUrl ?? "",
        videoDuration: saved.videoDuration ?? "",
        startDate: saved.startDate ?? "",
        role: saved.role ?? "",
        isPublished: saved.isPublished,
        sortOrder: saved.sortOrder,
        images: saved.images
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((i) => ({
            id: i.id,
            clientKey: i.id,
            url: i.url,
            alt: i.alt ?? "",
            kind: (i.kind === "mockup" ? "mockup" : "gallery") as ProjectImageInput["kind"],
            sortOrder: i.sortOrder,
          })),
        tags: saved.tags.map((t) => ({
          id: t.id,
          clientKey: t.id,
          name: t.name,
          color: t.color ?? "",
        })),
        features: saved.features
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((f) => ({
            id: f.id,
            clientKey: f.id,
            text: f.text,
            kind: (f.kind === "contribution" ? "contribution" : "feature") as ProjectFeatureInput["kind"],
            categoryId: f.categoryId,
            sortOrder: f.sortOrder,
            translations: toFeatureTranslationsMap(f.translations),
            images: [...f.images]
              .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id))
              .map((img) => ({
                id: img.id,
                clientKey: img.id,
                url: img.url,
                alt: img.alt ?? "",
                showInGallery: img.showInGallery,
                sortOrder: img.sortOrder,
              })),
          })),
        translations: toProjectTranslationsMap(saved.translations),
      },
    };
  } catch (error) {
    if (error instanceof Error && error.message === "SLUG_TAKEN") {
      return {
        ok: false,
        error: "Slug sudah dipakai project lain.",
        fieldErrors: { slug: "Slug sudah dipakai project lain." },
      };
    }
    console.error("saveProjectAction error:", error);
    return { ok: false, error: "Terjadi kesalahan saat menyimpan project." };
  }
}

export async function createFeatureCategoryAction(
  label: string
): Promise<{ ok: boolean; error?: string; id?: string }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Sesi Anda telah berakhir." };

  const trimmed = label.trim();
  if (!trimmed) return { ok: false, error: "Label kategori wajib diisi." };

  let slug = slugify(trimmed);
  if (!slug) slug = `kategori-${Date.now()}`;

  try {
    const existing = await prisma.projectFeatureCategory.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (existing) {
      return { ok: false, error: "Kategori dengan nama itu sudah ada." };
    }

    const maxOrder = await prisma.projectFeatureCategory.aggregate({
      _max: { sortOrder: true },
    });
    const created = await prisma.projectFeatureCategory.create({
      data: {
        slug,
        label: trimmed,
        sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
      },
    });

    updateTag("project-feature-categories");
    updateTag("projects");
    revalidatePath("/admin/projects");
    revalidatePath("/projects");
    return { ok: true, id: created.id };
  } catch (error) {
    console.error("createFeatureCategoryAction error:", error);
    return { ok: false, error: "Gagal membuat kategori." };
  }
}

export async function updateFeatureCategoryAction(
  id: string,
  label: string
): Promise<{ ok: boolean; error?: string }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Sesi Anda telah berakhir." };

  const trimmed = label.trim();
  if (!trimmed) return { ok: false, error: "Label kategori wajib diisi." };

  try {
    await prisma.projectFeatureCategory.update({
      where: { id },
      data: { label: trimmed },
    });

    updateTag("project-feature-categories");
    updateTag("projects");
    revalidatePath("/admin/projects");
    revalidatePath("/projects");
    return { ok: true };
  } catch (error) {
    console.error("updateFeatureCategoryAction error:", error);
    return { ok: false, error: "Gagal mengubah kategori." };
  }
}

export async function deleteFeatureCategoryAction(
  id: string
): Promise<{ ok: boolean; error?: string }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Sesi Anda telah berakhir." };

  try {
    const usage = await prisma.projectFeature.count({
      where: { categoryId: id },
    });
    if (usage > 0) {
      return {
        ok: false,
        error: `Kategori masih dipakai ${usage} feature. Pindahkan dulu ke kategori lain.`,
      };
    }

    await prisma.projectFeatureCategory.delete({ where: { id } });

    updateTag("project-feature-categories");
    updateTag("projects");
    revalidatePath("/admin/projects");
    revalidatePath("/projects");
    return { ok: true };
  } catch (error) {
    console.error("deleteFeatureCategoryAction error:", error);
    return { ok: false, error: "Gagal menghapus kategori." };
  }
}

export async function deleteProjectAction(id: string) {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/auth");

  const deleted = await prisma.project.delete({ where: { id } });
  updateTag("projects");
  updateTag(`project-${deleted.slug}`);
  revalidatePath("/admin/projects");
  revalidatePath("/projects");
  revalidatePath(`/projects/${deleted.slug}`);
  redirect("/admin/projects");
}
