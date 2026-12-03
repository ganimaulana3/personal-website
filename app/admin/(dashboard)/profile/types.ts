import type { Locale } from "@/lib/i18n";

export const SOCIAL_PLATFORMS = [
  { value: "github", label: "GitHub", defaultIconKey: "github" },
  { value: "linkedin", label: "LinkedIn", defaultIconKey: "linkedin" },
  { value: "instagram", label: "Instagram", defaultIconKey: "instagram" },
  { value: "tiktok", label: "TikTok", defaultIconKey: "tiktok" },
  { value: "youtube", label: "YouTube", defaultIconKey: "youtube" },
  { value: "discord", label: "Discord", defaultIconKey: "discord" },
] as const;

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number]["value"];

export interface ProfileTranslationInput {
  locale: Locale;
  metaTitle: string;
  metaDescription: string;
  greeting: string;
  firstName: string;
  lastName: string;
  nameSuffix: string;
  tagline: string;
  description: string;
  availableText: string;
  aboutText: string;
  educationText: string;
  educationTextShort: string;
}

export interface SocialLinkInput {
  id?: string;
  clientKey: string;
  platform: string;
  url: string;
  iconKey: string;
  sortOrder: number;
  isActive: boolean;
}

export interface ProfileFormPayload {
  id?: string;
  email: string;
  location: string;
  responseTime: string;
  avatarUrl: string;
  resumeUrl: string;
  isAvailable: boolean;
  highlightedSkills: string[];
  translations: Record<Locale, ProfileTranslationInput>;
  socials: SocialLinkInput[];
}

export type SaveProfileResult =
  | { ok: true; profile: ProfileFormPayload; message: string }
  | { ok: false; error: string };
