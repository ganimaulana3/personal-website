import { createElement, type ReactNode } from "react";
import { Globe } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { Github, Instagram, Linkedin, Tiktok, Youtube, Discord } from "@/components/ShadcnIcons";
import { getSkillIcon } from "@/components/skills/skillIconRegistry";

export type SizedIconComponent = ComponentType<
    SVGProps<SVGSVGElement> & { size?: number | string }
>;

// Mapping iconKey sosial (LinkItem.iconKey / SocialLink.iconKey) ke komponen
// ikon brand. Key di luar daftar ini dicoba ke registry skill/Devicon/Iconify.
export const linkIcons: Record<string, SizedIconComponent> = {
    github: Github,
    linkedin: Linkedin,
    instagram: Instagram,
    tiktok: Tiktok,
    youtube: Youtube,
    discord: Discord,
    globe: Globe,
};

// Render ikon link sebagai ReactNode — bukan komponen — supaya aman dipakai di
// dalam render tanpa melanggar aturan pembuatan komponen saat render.
// Urutan: ikon sosial brand -> registry skill (custom/Devicon/Iconify) -> Globe.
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
