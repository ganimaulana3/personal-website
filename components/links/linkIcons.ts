import type { ComponentType, SVGProps } from "react";
import { Globe } from "lucide-react";
import { Github, Instagram, Linkedin, Tiktok, Youtube, Discord } from "@/components/ShadcnIcons";

export type SizedIconComponent = ComponentType<
    SVGProps<SVGSVGElement> & { size?: number | string }
>;

// Mapping iconKey (LinkItem.iconKey / SocialLink.iconKey) ke komponen ikon.
// Key tidak dikenal → Globe.
export const linkIcons: Record<string, SizedIconComponent> = {
    github: Github,
    linkedin: Linkedin,
    instagram: Instagram,
    tiktok: Tiktok,
    youtube: Youtube,
    discord: Discord,
    globe: Globe,
};
