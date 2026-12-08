import { cacheLife, cacheTag } from "next/cache";
import type {
  Project,
  ProjectFeature,
  ProjectFeatureCategory,
  ProjectFeatureImage,
  ProjectFeatureTranslation,
  ProjectImage,
  ProjectTag,
  ProjectTranslation,
} from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export type ProjectCategory = "web" | "mobile" | "others";
export type ProjectImageKind = "mockup" | "gallery";
export type ProjectFeatureKind = "feature" | "contribution";

export interface ProjectTranslationItem {
  locale: string;
  title: string | null;
  description: string | null;
  role: string | null;
  startDate: string | null;
}

export interface ProjectFeatureTranslationItem {
  locale: string;
  text: string;
}

export interface ProjectTagItem {
  id: string;
  name: string;
  color: string | null;
}

export interface ProjectImageItem {
  id: string;
  url: string;
  alt: string | null;
  kind: ProjectImageKind;
  sortOrder: number;
  fromFeature?: boolean;
}

export interface ProjectFeatureImageItem {
  id: string;
  url: string;
  alt: string | null;
  showInGallery: boolean;
  sortOrder: number;
}

export interface ProjectFeatureCategoryItem {
  id: string;
  slug: string;
  label: string;
  sortOrder: number;
  isActive: boolean;
}

export interface ProjectFeatureItem {
  id: string;
  text: string;
  kind: ProjectFeatureKind;
  category: ProjectFeatureCategoryItem | null;
  sortOrder: number;
  translations: ProjectFeatureTranslationItem[];
  images: ProjectFeatureImageItem[];
}

export interface ProjectSummary {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: ProjectCategory;
  thumbnail: string | null;
  link: string | null;
  featured: boolean;
  videoUrl: string | null;
  videoDuration: string | null;
  detailPath: string;
  tags: ProjectTagItem[];
  translations: ProjectTranslationItem[];
}

export interface ProjectDetail extends ProjectSummary {
  startDate: string | null;
  role: string | null;
  mockups: ProjectImageItem[];
  gallery: ProjectImageItem[];
  keyFeatures: ProjectFeatureItem[];
  contributions: ProjectFeatureItem[];
}

type ProjectTagRecord = Pick<ProjectTag, "id" | "name" | "color">;
type ProjectTranslationRecord = Pick<
  ProjectTranslation,
  "locale" | "title" | "description" | "role" | "startDate"
>;
type ProjectImageRecord = Pick<
  ProjectImage,
  "id" | "url" | "alt" | "kind" | "sortOrder"
>;
type ProjectFeatureTranslationRecord = Pick<
  ProjectFeatureTranslation,
  "locale" | "text"
>;
type ProjectFeatureImageRecord = Pick<
  ProjectFeatureImage,
  "id" | "url" | "alt" | "showInGallery" | "sortOrder"
>;
type ProjectFeatureCategoryRecord = Pick<
  ProjectFeatureCategory,
  "id" | "slug" | "label" | "sortOrder" | "isActive"
>;
type ProjectFeatureRecord = Pick<
  ProjectFeature,
  "id" | "text" | "kind" | "categoryId" | "sortOrder"
> & {
  translations: ProjectFeatureTranslationRecord[];
  images: ProjectFeatureImageRecord[];
  category: ProjectFeatureCategoryRecord | null;
};

type ProjectWithTags = Project & {
  tags: ProjectTagRecord[];
  translations: ProjectTranslationRecord[];
};
type ProjectWithRelations = ProjectWithTags & {
  images: ProjectImageRecord[];
  features: ProjectFeatureRecord[];
};

const PROJECT_CATEGORIES = new Set<ProjectCategory>([
  "web",
  "mobile",
  "others",
]);

function emptyToNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function toCategory(value: string): ProjectCategory {
  return PROJECT_CATEGORIES.has(value as ProjectCategory)
    ? (value as ProjectCategory)
    : "others";
}

function toImageKind(value: string): ProjectImageKind {
  return value === "mockup" ? "mockup" : "gallery";
}

function toFeatureKind(value: string): ProjectFeatureKind {
  return value === "contribution" ? "contribution" : "feature";
}

function mapFeatureCategory(
  category: ProjectFeatureCategoryRecord | null
): ProjectFeatureCategoryItem | null {
  if (!category) return null;
  return {
    id: category.id,
    slug: category.slug,
    label: category.label,
    sortOrder: category.sortOrder,
    isActive: category.isActive,
  };
}

function bySortOrderThenId<T extends { id: string; sortOrder: number }>(
  a: T,
  b: T
) {
  return a.sortOrder - b.sortOrder || a.id.localeCompare(b.id);
}

function mapTag(tag: ProjectTagRecord): ProjectTagItem {
  return {
    id: tag.id,
    name: tag.name,
    color: tag.color,
  };
}

function mapProjectTranslation(
  translation: ProjectTranslationRecord
): ProjectTranslationItem {
  return {
    locale: translation.locale,
    title: translation.title,
    description: translation.description,
    role: translation.role,
    startDate: translation.startDate,
  };
}

function mapFeatureTranslation(
  translation: ProjectFeatureTranslationRecord
): ProjectFeatureTranslationItem {
  return {
    locale: translation.locale,
    text: translation.text,
  };
}

function mapImage(image: ProjectImageRecord): ProjectImageItem {
  return {
    id: image.id,
    url: image.url,
    alt: image.alt,
    kind: toImageKind(image.kind),
    sortOrder: image.sortOrder,
  };
}

function mapFeatureImage(
  image: ProjectFeatureImageRecord
): ProjectFeatureImageItem {
  return {
    id: image.id,
    url: image.url,
    alt: image.alt,
    showInGallery: image.showInGallery,
    sortOrder: image.sortOrder,
  };
}

function mapFeature(feature: ProjectFeatureRecord): ProjectFeatureItem {
  return {
    id: feature.id,
    text: feature.text,
    kind: toFeatureKind(feature.kind),
    category: mapFeatureCategory(feature.category),
    sortOrder: feature.sortOrder,
    translations: [...feature.translations]
      .sort((a, b) => a.locale.localeCompare(b.locale))
      .map(mapFeatureTranslation),
    images: [...feature.images].sort(bySortOrderThenId).map(mapFeatureImage),
  };
}

function toSummaryBase(
  project: ProjectWithTags,
  thumbnail: string | null
): ProjectSummary {
  return {
    id: project.id,
    slug: project.slug,
    title: project.title,
    description: project.description,
    category: toCategory(project.category),
    thumbnail,
    link: emptyToNull(project.link),
    featured: project.featured,
    videoUrl: emptyToNull(project.videoUrl),
    videoDuration: emptyToNull(project.videoDuration),
    detailPath: `/projects/${project.slug}`,
    tags: [...project.tags]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(mapTag),
    translations: [...project.translations]
      .sort((a, b) => a.locale.localeCompare(b.locale))
      .map(mapProjectTranslation),
  };
}

export function mapProjectToSummary(project: ProjectWithTags): ProjectSummary {
  return toSummaryBase(project, emptyToNull(project.thumbnail));
}

export function mapProjectToDetail(
  project: ProjectWithRelations
): ProjectDetail {
  const images = project.images.map(mapImage).sort(bySortOrderThenId);
  const mockups = images.filter((image) => image.kind === "mockup");
  const gallery = images.filter((image) => image.kind === "gallery");
  const features = project.features.map(mapFeature).sort(bySortOrderThenId);
  const keyFeatures = features.filter((feature) => feature.kind === "feature");
  const contributions = features.filter(
    (feature) => feature.kind === "contribution"
  );
  const thumbnail =
    emptyToNull(project.thumbnail) ??
    mockups[0]?.url ??
    gallery[0]?.url ??
    null;

  return {
    ...toSummaryBase(project, thumbnail),
    startDate: emptyToNull(project.startDate),
    role: emptyToNull(project.role),
    mockups,
    gallery,
    keyFeatures,
    contributions,
  };
}

export async function getPublishedProjects(): Promise<ProjectSummary[]> {
  "use cache";
  cacheLife("days");
  cacheTag("projects");

  const projects = await prisma.project.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    include: {
      tags: { orderBy: { name: "asc" } },
      translations: true,
    },
  });

  return projects.map(mapProjectToSummary);
}

export async function getPublishedProjectSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("days");
  cacheTag("projects");

  const projects = await prisma.project.findMany({
    where: { isPublished: true },
    select: { slug: true },
    orderBy: { sortOrder: "asc" },
  });

  return projects.map((project) => project.slug);
}

export async function getProjectFeatureCategories(): Promise<
  ProjectFeatureCategoryItem[]
> {
  "use cache";
  cacheLife("days");
  cacheTag("project-feature-categories");

  const categories = await prisma.projectFeatureCategory.findMany({
    orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
  });

  return categories.map(mapFeatureCategory).filter(
    (c): c is ProjectFeatureCategoryItem => c !== null
  );
}

export async function getPublishedProjectCount(): Promise<number> {
  "use cache";
  cacheLife("days");
  cacheTag("projects");

  return prisma.project.count({ where: { isPublished: true } });
}

export async function getProjectBySlug(
  slug: string
): Promise<ProjectDetail | null> {
  "use cache";
  cacheLife("days");
  cacheTag("projects");
  cacheTag(`project-${slug}`);

  const project = await prisma.project.findUnique({
    where: { slug },
    include: {
      tags: { orderBy: { name: "asc" } },
      translations: true,
      images: {
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      },
      features: {
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        include: {
          translations: true,
          images: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
          category: true,
        },
      },
    },
  });

  if (!project?.isPublished) return null;
  return mapProjectToDetail(project);
}
