import { ImageResponse } from "next/og";
import { loadOgFont, OG_CONTENT_TYPE, OG_SIZE, OgCard } from "@/lib/og-image";
import { SITE_DESCRIPTION } from "@/lib/seo";

export const alt = "Gani Maulana — Personal Website";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  const font = await loadOgFont();

  return new ImageResponse(
    <OgCard
      title="Gani Maulana"
      description={SITE_DESCRIPTION}
      tags={["Web Developer", "Mobile Developer"]}
    />,
    {
      ...OG_SIZE,
      fonts: [{ name: "Geist", data: font, weight: 400, style: "normal" }],
    }
  );
}
