import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { ProjectForm } from "@/components/admin/projects/ProjectForm";
import { prisma } from "@/lib/prisma";
import { getProjectFeatureCategories } from "@/lib/projects";
import { connection } from "next/server";
import {
  toFeatureTranslationsMap,
  toProjectTranslationsMap,
  type ProjectCategory,
  type ProjectFeatureInput,
  type ProjectFormPayload,
  type ProjectImageInput,
} from "../types";

async function EditProjectLoader({ id }: { id: string }) {
  await connection();

  const [project, existingTags, featureCategories] = await Promise.all([
    prisma.project.findUnique({
      where: { id },
      include: {
        images: true,
        tags: true,
        translations: true,
        features: { include: { translations: true, images: true, category: true } },
      },
    }),
    prisma.projectTag.findMany({
      select: { name: true },
      distinct: ["name"],
      orderBy: { name: "asc" },
    }),
    getProjectFeatureCategories(),
  ]);

  if (!project) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-6 text-sm text-destructive">
        Project tidak ditemukan.
      </div>
    );
  }

  const images: ProjectImageInput[] = project.images
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((i) => ({
      id: i.id,
      clientKey: i.id,
      url: i.url,
      alt: i.alt ?? "",
      kind: i.kind === "mockup" ? "mockup" : "gallery",
      sortOrder: i.sortOrder,
    }));

  const features: ProjectFeatureInput[] = project.features
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((f) => ({
      id: f.id,
      clientKey: f.id,
      text: f.text,
      kind: f.kind === "contribution" ? "contribution" : "feature",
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
    }));

  const initialData: ProjectFormPayload = {
    id: project.id,
    slug: project.slug,
    title: project.title,
    description: project.description,
    category: (project.category as ProjectCategory) || "web",
    thumbnail: project.thumbnail ?? "",
    link: project.link ?? "",
    featured: project.featured,
    videoUrl: project.videoUrl ?? "",
    videoDuration: project.videoDuration ?? "",
    startDate: project.startDate ?? "",
    role: project.role ?? "",
    isPublished: project.isPublished,
    sortOrder: project.sortOrder,
    images,
    tags: project.tags.map((t) => ({
      id: t.id,
      clientKey: t.id,
      name: t.name,
      color: t.color ?? "",
    })),
    features,
    translations: toProjectTranslationsMap(project.translations),
  };

  return (
    <ProjectForm
      key={initialData.id ?? "new"}
      initialData={initialData}
      tagSuggestions={existingTags.map((t) => t.name)}
      featureCategories={featureCategories}
    />
  );
}

function EditSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-16 rounded-xl" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Skeleton className="h-96 rounded-xl lg:col-span-8" />
        <Skeleton className="h-96 rounded-xl lg:col-span-4" />
      </div>
    </div>
  );
}

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense fallback={<EditSkeleton />}>
      <EditProjectLoader id={id} />
    </Suspense>
  );
}
