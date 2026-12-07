import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { loadOgFont, OG_CONTENT_TYPE, OG_SIZE, OgCard } from "@/lib/og-image";
import { getProjectBySlug } from "@/lib/projects";
import { SITE_DESCRIPTION } from "@/lib/seo";

export const alt = "Proyek Gani Maulana";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const font = await loadOgFont();

  return new ImageResponse(
    <OgCard
      title={project.title}
      description={project.description || SITE_DESCRIPTION}
      tags={project.tags.map((tag) => tag.name)}
    />,
    {
      ...OG_SIZE,
      fonts: [{ name: "Geist", data: font, weight: 400, style: "normal" }],
    }
  );
}
