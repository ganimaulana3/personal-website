import { createElement, type ReactNode } from "react";
import { Globe } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { getSkillIcon } from "@/components/skills/skillIconRegistry";

export type SizedIconComponent = ComponentType<
    SVGProps<SVGSVGElement> & { size?: number | string }
>;

// Icon brand sosial -> iconify id (simple-icons = logo brand monochrome).
const BRAND_ICON_IDS: Record<string, string> = {
    github: "simple-icons:github",
    linkedin: "simple-icons:linkedin",
    instagram: "simple-icons:instagram",
    tiktok: "simple-icons:tiktok",
    youtube: "simple-icons:youtube",
    discord: "simple-icons:discord",
};

// Mapping iconKey sosial (LinkItem.iconKey / SocialLink.iconKey) ke komponen
// ikon. Key di luar daftar brand dicoba ke registry icon (iconify/devicon warisan).
export const linkIcons: Record<string, SizedIconComponent> = Object.fromEntries(
    Object.entries(BRAND_ICON_IDS).map(([key, id]) => [
        key,
        getSkillIcon(`iconify:${id}`) as SizedIconComponent,
    ])
);

// Render ikon link sebagai ReactNode — bukan komponen — supaya aman dipakai di
// dalam render tanpa melanggar aturan pembuatan komponen saat render.
// Urutan: ikon sosial brand -> registry icon -> Globe.
export function linkIconNode(
    iconKey: string | null | undefined,
    props: { size?: number | string; className?: string } = {}
): ReactNode {
    const Icon =
        linkIcons[(iconKey ?? "").toLowerCase()] ??
        getSkillIcon(iconKey) ??
        Globe;
    return createElement(Icon, props);
}
