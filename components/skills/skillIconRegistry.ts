import * as SkillIcons from "./SkillIcons";
import { DEVICON_ICON_KEYS } from "./deviconIconKeys";
import { icons as lucideIcons, type LucideIcon } from "lucide-react";
import { Icon as IconifyIcon } from "@iconify/react";
import { createElement, type ComponentType } from "react";

export interface SkillIconProps {
  size?: number | string;
  className?: string;
  title?: string;
}

export type SkillIconComponent = ComponentType<SkillIconProps>;

// Registry iconKey (String) -> komponen icon.
// Mendukung icon custom di SkillIcons.tsx dan icon font Devicon.
export const SKILL_ICON_MAP = SkillIcons as unknown as Record<
  string,
  SkillIconComponent
>;

const DEVICON_ICON_KEY_SET = new Set<string>(DEVICON_ICON_KEYS);
const deviconIconCache = new Map<string, SkillIconComponent>();

const POPULAR_DEVICON_KEYS = [
  "devicon-typescript-original",
  "devicon-javascript-plain",
  "devicon-react-original",
  "devicon-nextjs-plain",
  "devicon-vuejs-plain",
  "devicon-angular-plain",
  "devicon-svelte-plain",
  "devicon-solidjs-plain",
  "devicon-astro-plain",
  "devicon-nuxtjs-plain",
  "devicon-nodejs-plain",
  "devicon-denojs-original",
  "devicon-bun-plain",
  "devicon-go-plain",
  "devicon-rust-plain",
  "devicon-python-plain",
  "devicon-java-plain",
  "devicon-kotlin-plain",
  "devicon-swift-plain",
  "devicon-dart-plain",
  "devicon-flutter-plain",
  "devicon-c-original",
  "devicon-cplusplus-plain",
  "devicon-csharp-plain",
  "devicon-dotnetcore-plain",
  "devicon-php-plain",
  "devicon-ruby-plain",
  "devicon-html5-plain",
  "devicon-css3-plain",
  "devicon-sass-plain",
  "devicon-tailwindcss-original",
  "devicon-bootstrap-plain",
  "devicon-docker-plain",
  "devicon-kubernetes-plain",
  "devicon-nginx-original",
  "devicon-terraform-plain",
  "devicon-ansible-plain",
  "devicon-github-original",
  "devicon-gitlab-plain",
  "devicon-git-plain",
  "devicon-postgresql-plain",
  "devicon-mysql-original",
  "devicon-mongodb-plain",
  "devicon-redis-plain",
  "devicon-sqlite-plain",
  "devicon-prisma-plain",
  "devicon-supabase-plain",
  "devicon-firebase-plain",
  "devicon-amazonwebservices-plain",
  "devicon-googlecloud-plain",
  "devicon-azure-plain",
  "devicon-vercel-plain",
  "devicon-netlify-plain",
  "devicon-cloudflare-plain",
  "devicon-railway-plain",
  "devicon-digitalocean-plain",
  "devicon-graphql-plain",
  "devicon-trpc-plain",
  "devicon-reactrouter-plain",
  "devicon-redux-plain",
  "devicon-zustand-plain",
  "devicon-vitejs-plain",
  "devicon-webpack-plain",
  "devicon-npm-plain",
  "devicon-pnpm-plain",
  "devicon-yarn-plain",
];
const POPULAR_DEVICON_KEY_SET = new Set<string>(POPULAR_DEVICON_KEYS);

function getDeviconIcon(key: string): SkillIconComponent {
  const cached = deviconIconCache.get(key);
  if (cached) return cached;

  const Icon: SkillIconComponent = ({
    size,
    className,
    title,
  }: SkillIconProps) =>
    createElement("i", {
      className: `${key} colored${className ? ` ${className}` : ""}`,
      style: size === undefined ? undefined : { fontSize: size },
      title,
      "aria-hidden": true,
    });

  deviconIconCache.set(key, Icon);
  return Icon;
}

// Iconify: iconKey "iconify:<prefix>:<name>" (mis. "iconify:lucide:code").
// Dirender via @iconify/react — icon monochrome memakai currentColor,
// jadi otomatis mengikuti theme terang/gelap.
export const ICONIFY_KEY_PREFIX = "iconify:";
const ICONIFY_KEY_REGEX = /^iconify:[a-z0-9-]+:[a-z0-9._-]+$/i;
const iconifyIconCache = new Map<string, SkillIconComponent>();

function getIconifyIcon(key: string): SkillIconComponent | null {
  if (!ICONIFY_KEY_REGEX.test(key)) return null;
  const iconId = key.slice(ICONIFY_KEY_PREFIX.length);
  const cached = iconifyIconCache.get(iconId);
  if (cached) return cached;

  const Icon: SkillIconComponent = ({ size, className }) =>
    createElement(IconifyIcon, {
      icon: iconId,
      width: size ?? 24,
      height: size ?? 24,
      className,
    });

  iconifyIconCache.set(iconId, Icon);
  return Icon;
}

export const SKILL_ICON_KEYS = [
  ...Object.keys(SKILL_ICON_MAP)
    .filter((key) => /^[A-Z]/.test(key))
    .sort((a, b) => a.localeCompare(b)),
  ...POPULAR_DEVICON_KEYS,
  ...DEVICON_ICON_KEYS.filter((key) => !POPULAR_DEVICON_KEY_SET.has(key)),
];

export function getSkillIcon(
  key: string | null | undefined
): SkillIconComponent | null {
  if (!key) return null;
  return (
    SKILL_ICON_MAP[key] ??
    (DEVICON_ICON_KEY_SET.has(key)
      ? getDeviconIcon(key)
      : getIconifyIcon(key))
  );
}

export function isSkillIconKey(key: string | null | undefined): boolean {
  return Boolean(key && getSkillIcon(key));
}

// SkillCategory.iconKey menyimpan nama icon Lucide (mis. "Wrench", "Code2")
// — beda registry dengan icon brand skill di atas.
export function getLucideIcon(
  key: string | null | undefined
): LucideIcon | null {
  if (!key) return null;
  return (lucideIcons as Record<string, LucideIcon | undefined>)[key] ?? null;
}
