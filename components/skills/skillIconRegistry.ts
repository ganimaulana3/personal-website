"use client";

import dynamic from "next/dynamic";
import { createElement, useEffect, type ComponentType } from "react";
import * as SkillIcons from "./SkillIcons";
import { ICONIFY_KEY_PREFIX, ICONIFY_KEY_REGEX } from "./skillIconConstants";

export { ICONIFY_KEY_PREFIX };

export interface SkillIconProps {
  size?: number | string;
  className?: string;
  title?: string;
}

export type SkillIconComponent = ComponentType<SkillIconProps>;

// Registry iconKey (String) -> komponen icon.
// Mendukung icon custom di SkillIcons.tsx, Devicon, dan Iconify.
export const SKILL_ICON_MAP = SkillIcons as unknown as Record<
  string,
  SkillIconComponent
>;

const DEVICON_KEY_REGEX = /^devicon-[a-z0-9-]+$/i;
const deviconIconCache = new Map<string, SkillIconComponent>();
let deviconCssLoaded = false;

function ensureDeviconCss() {
  if (deviconCssLoaded || typeof document === "undefined") return;
  deviconCssLoaded = true;
  for (const href of ["/devicon.min.css", "/devicon-dark.css"]) {
    if (document.querySelector(`link[href="${href}"]`)) continue;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.appendChild(link);
  }
}

function getDeviconIcon(key: string): SkillIconComponent {
  const cached = deviconIconCache.get(key);
  if (cached) return cached;

  const Icon: SkillIconComponent = ({
    size,
    className,
    title,
  }: SkillIconProps) => {
    useEffect(() => {
      ensureDeviconCss();
    }, []);

    return createElement("i", {
      className: `${key} colored${className ? ` ${className}` : ""}`,
      style: size === undefined ? undefined : { fontSize: size },
      title,
      "aria-hidden": true,
    });
  };

  deviconIconCache.set(key, Icon);
  return Icon;
}

// Iconify: iconKey "iconify:<prefix>:<name>" (mis. "iconify:lucide:code").
// Di-load dinamis agar @iconify/react tidak membebani bundle awal jika tidak dipakai.
const iconifyIconCache = new Map<string, SkillIconComponent>();

const LazyIconifyIcon = dynamic(
  () => import("@iconify/react").then((m) => m.Icon),
  { ssr: false }
);

function getIconifyIcon(key: string): SkillIconComponent | null {
  if (!ICONIFY_KEY_REGEX.test(key)) return null;
  const iconId = key.slice(ICONIFY_KEY_PREFIX.length);
  const cached = iconifyIconCache.get(iconId);
  if (cached) return cached;

  const Icon: SkillIconComponent = ({ size, className }) =>
    createElement(LazyIconifyIcon, {
      icon: iconId,
      width: size ?? 24,
      height: size ?? 24,
      className,
    });

  iconifyIconCache.set(iconId, Icon);
  return Icon;
}

export function getSkillIcon(
  key: string | null | undefined
): SkillIconComponent | null {
  if (!key) return null;
  return (
    SKILL_ICON_MAP[key] ??
    (DEVICON_KEY_REGEX.test(key)
      ? getDeviconIcon(key)
      : getIconifyIcon(key))
  );
}
