export type ProjectCategory = "web" | "mobile" | "others";
export type ProjectImageKind = "mockup" | "gallery";
export type ProjectFeatureKind = "feature" | "contribution";
export type UploadStatus = "done" | "uploading" | "error";

export interface ProjectImageInput {
  id?: string;
  clientKey: string;
  url: string;
  alt: string;
  kind: ProjectImageKind;
  sortOrder: number;
  status?: UploadStatus;
  previewUrl?: string;
}

export interface ProjectTagInput {
  id?: string;
  clientKey: string;
  name: string;
  color: string;
}

export interface ProjectFeatureInput {
  id?: string;
  clientKey: string;
  text: string;
  kind: ProjectFeatureKind;
  sortOrder: number;
}

export interface ProjectFormPayload {
  id?: string;
  slug: string;
  title: string;
  description: string;
  category: ProjectCategory;
  thumbnail: string;
  link: string;
  featured: boolean;
  videoUrl: string;
  videoDuration: string;
  startDate: string;
  role: string;
  isPublished: boolean;
  sortOrder: number;
  images: ProjectImageInput[];
  tags: ProjectTagInput[];
  features: ProjectFeatureInput[];
}

export interface ProjectListItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  isPublished: boolean;
  featured: boolean;
  sortOrder: number;
  thumbnail: string | null;
}

export interface SaveProjectResult {
  ok: boolean;
  error?: string;
  message?: string;
  project?: ProjectFormPayload;
  fieldErrors?: Partial<Record<"title" | "slug" | "description" | "category", string>>;
}
