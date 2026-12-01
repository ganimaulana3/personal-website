import { io } from "next/cache";
import type {
  Project,
  ProjectFeature,
  ProjectImage,
  ProjectTag,
} from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export type ProjectCategory = "web" | "mobile" | "others";
export type ProjectImageKind = "mockup" | "gallery";
export type ProjectFeatureKind = "feature" | "contribution";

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
}

export interface ProjectFeatureItem {
  id: string;
  text: string;
  kind: ProjectFeatureKind;
  sortOrder: number;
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
type ProjectImageRecord = Pick<
  ProjectImage,
  "id" | "url" | "alt" | "kind" | "sortOrder"
>;
type ProjectFeatureRecord = Pick<
  ProjectFeature,
  "id" | "text" | "kind" | "sortOrder"
>;

type ProjectWithTags = Project & { tags: ProjectTagRecord[] };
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

function mapImage(image: ProjectImageRecord): ProjectImageItem {
  return {
    id: image.id,
    url: image.url,
    alt: image.alt,
    kind: toImageKind(image.kind),
    sortOrder: image.sortOrder,
  };
}

function mapFeature(feature: ProjectFeatureRecord): ProjectFeatureItem {
  return {
    id: feature.id,
    text: feature.text,
    kind: toFeatureKind(feature.kind),
    sortOrder: feature.sortOrder,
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
  await io();

  const projects = await prisma.project.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    include: {
      tags: { orderBy: { name: "asc" } },
    },
  });

  return projects.map(mapProjectToSummary);
}

export async function getProjectBySlug(
  slug: string
): Promise<ProjectDetail | null> {
  await io();

  const project = await prisma.project.findUnique({
    where: { slug },
    include: {
      tags: { orderBy: { name: "asc" } },
      images: {
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      },
      features: {
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      },
    },
  });

  if (!project?.isPublished) return null;
  return mapProjectToDetail(project);
}
