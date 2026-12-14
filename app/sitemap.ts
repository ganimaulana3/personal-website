import type { MetadataRoute } from "next";
import { getPublishedProjectSlugs } from "@/lib/projects";
import { getPublishedArticleSlugs } from "@/lib/articles-server";
import { ROADMAP_LEVELS } from "@/lib/roadmap";

const BASE_URL = "https://www.ganii.my.id";

// Halaman publik statis. /admin tidak di-index (robots + metadata),
// /chat dan /menu bersifat interaktif/navigasi sehingga tidak disertakan.
const STATIC_ROUTES: Array<{
  path: string;
  priority: number;
}> = [
  { path: "", priority: 1 },
  { path: "/about", priority: 0.8 },
  { path: "/about/journey", priority: 0.7 },
  { path: "/projects", priority: 0.8 },
  { path: "/articles", priority: 0.8 },
  { path: "/roadmap", priority: 0.7 },
  { path: "/skills", priority: 0.7 },
  { path: "/assets", priority: 0.7 },
  { path: "/tools/slowed-reverb", priority: 0.7 },
  { path: "/tools/8d-audio", priority: 0.7 },
  { path: "/tools/pdf-merge", priority: 0.7 },
  { path: "/tools/pdf-compress", priority: 0.7 },
  { path: "/links", priority: 0.6 },
  { path: "/contact", priority: 0.6 },
  { path: "/privacy", priority: 0.3 },
  { path: "/terms", priority: 0.3 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map(
    ({ path, priority }) => ({
      url: `${BASE_URL}${path}`,
      lastModified,
      changeFrequency: "weekly",
      priority,
    })
  );

  const [projectSlugs, articleSlugs] = await Promise.all([
    getPublishedProjectSlugs(),
    getPublishedArticleSlugs(),
  ]);
  const projectEntries: MetadataRoute.Sitemap = projectSlugs.map((slug) => ({
    url: `${BASE_URL}/projects/${slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.7,
  }));
  const articleEntries: MetadataRoute.Sitemap = articleSlugs.map((slug) => ({
    url: `${BASE_URL}/articles/${slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.7,
  }));
  const roadmapLevelEntries: MetadataRoute.Sitemap = ROADMAP_LEVELS.map(
    ({ level }) => ({
      url: `${BASE_URL}/roadmap/${level}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.6,
    })
  );

  return [
    ...staticEntries,
    ...projectEntries,
    ...articleEntries,
    ...roadmapLevelEntries,
  ];
}
