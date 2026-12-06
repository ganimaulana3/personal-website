import type { Locale } from "@/lib/i18n";
import { getProfile } from "@/lib/profile";
import {
  getPublishedProjects,
  type ProjectSummary,
} from "@/lib/projects";
import { getSkillsPageData } from "@/lib/skills-server";
import { resolveSkillGroupTitle } from "@/lib/skills";
import { getTimelineItems } from "@/lib/timeline-server";
import { resolveTimelineText, type TimelineItemData } from "@/lib/timeline";
import { EXTRA_CONTEXT } from "./extra-context";

const MAX_PROJECTS = 12;
const MAX_DESCRIPTION_CHARS = 400;
const MAX_SKILLS_PER_GROUP = 30;
const MAX_TIMELINE_ITEMS = 20;

function truncate(text: string | null | undefined, max: number): string {
  const trimmed = text?.trim();
  if (!trimmed) return "";
  return trimmed.length > max ? `${trimmed.slice(0, max)}…` : trimmed;
}

function pickTranslation<T extends { locale: string }>(
  translations: T[],
  locale: Locale,
  fields: (t: T) => (string | null)[]
): (string | null)[] {
  const preferred =
    translations.find((t) => t.locale === locale) ??
    translations.find((t) => t.locale === "id") ??
    translations[0];
  return preferred ? fields(preferred) : [];
}

function buildProfileData(
  profile: NonNullable<Awaited<ReturnType<typeof getProfile>>>,
  locale: Locale
) {
  const t = profile.translations.find((tr) => tr.locale === locale)
    ?? profile.translations.find((tr) => tr.locale === "id")
    ?? profile.translations[0];

  return {
    name: t ? [t.firstName, t.lastName].filter(Boolean).join(" ").trim() : "",
    tagline: t?.tagline?.trim() || null,
    bio: t?.description?.trim() || null,
    about: t?.aboutText ? truncate(t.aboutText, 800) : null,
    availability: t?.availableText?.trim() || null,
    education: t?.educationText?.trim() || null,
    location: profile.location || null,
    responseTime: profile.responseTime || null,
    openToWork: profile.isAvailable || null,
    highlightedSkills: profile.highlightedSkills?.length
      ? profile.highlightedSkills
      : null,
    email: profile.email || null,
    resumeUrl: profile.resumeUrl || null,
    socials: profile.socials.length
      ? profile.socials.map((s) => ({ platform: s.platform, url: s.url }))
      : [],
  };
}

function buildProjectsData(projects: ProjectSummary[], locale: Locale) {
  return projects.slice(0, MAX_PROJECTS).map((p) => {
    const [title, description, role] = pickTranslation(
      p.translations,
      locale,
      (t) => [t.title, t.description, t.role]
    );
    return {
      title: title ?? p.title,
      category: p.category,
      featured: p.featured || null,
      description: description?.trim()
        ? truncate(description, MAX_DESCRIPTION_CHARS)
        : null,
      role: role?.trim() || null,
      tags: p.tags.map((tag) => tag.name),
      link: p.link,
      detailPage: p.detailPath,
      thumbnail: p.thumbnail,
    };
  });
}

function buildSkillsData(
  page: Awaited<ReturnType<typeof getSkillsPageData>>,
  locale: Locale
) {
  return page.groups
    .filter((group) => group.items.length > 0)
    .map((group) => ({
      group: resolveSkillGroupTitle(group, locale),
      skills: group.items
        .slice(0, MAX_SKILLS_PER_GROUP)
        .map((s) => (s.level > 0 ? `${s.name} (${s.level}%)` : s.name)),
    }));
}

function buildTimelineData(items: TimelineItemData[], locale: Locale) {
  return items.slice(0, MAX_TIMELINE_ITEMS).map((item) => ({
    type: item.type,
    year: item.year,
    title: resolveTimelineText(item, locale, "title") ?? item.title,
    subtitle: resolveTimelineText(item, locale, "subtitle"),
    description: resolveTimelineText(item, locale, "description")
      ? truncate(resolveTimelineText(item, locale, "description"), 300)
      : null,
  }));
}

export interface ChatContextData {
  profile: unknown;
  projects: unknown[];
  skills: unknown[];
  timeline: unknown[];
  sitePages: { path: string; label: string }[];
  extra: unknown;
}

export interface ChatContext {
  data: ChatContextData;
  ownerName: string;
}

const CONTEXT_CACHE_TTL_MS = 5 * 60 * 1000;
const contextCache = new Map<Locale, { data: ChatContext; expiresAt: number }>();

export async function getChatContext(locale: Locale): Promise<ChatContext> {
  const cached = contextCache.get(locale);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const [profile, projects, skillsPage, timeline] = await Promise.all([
    getProfile(),
    getPublishedProjects(),
    getSkillsPageData(),
    getTimelineItems(),
  ]);

  const profileData = profile ? buildProfileData(profile, locale) : null;

  const data: ChatContextData = {
    profile: profileData,
    projects: buildProjectsData(projects, locale),
    skills: buildSkillsData(skillsPage, locale),
    timeline: buildTimelineData(timeline, locale),
    sitePages: SITE_PAGES,
    extra: EXTRA_CONTEXT,
  };

  const ownerName = profileData?.name?.trim() || "the portfolio owner";

  const result: ChatContext = { data, ownerName };
  contextCache.set(locale, {
    data: result,
    expiresAt: Date.now() + CONTEXT_CACHE_TTL_MS,
  });
  return result;
}

const SITE_PAGES = [
  { path: "/", label: "Home" },
  { path: "/about", label: "About" },
  { path: "/about/journey", label: "Career Journey / Timeline" },
  { path: "/skills", label: "Skills" },
  { path: "/projects", label: "Projects" },
  { path: "/menu", label: "Menu Lainnya" },
];
