"use client";

import dynamic from "next/dynamic";
import { createElement, type ComponentType } from "react";
import {
  ICONIFY_KEY_PREFIX,
  resolveIconifyId,
} from "./iconCompat";

export { ICONIFY_KEY_PREFIX };

export interface SkillIconProps {
  size?: number | string;
  className?: string;
  title?: string;
}

export type SkillIconComponent = ComponentType<SkillIconProps>;

// Semua iconKey (kanonik "iconify:..." maupun key warisan) di-resolve ke
// iconify id lalu dirender via @iconify/react. Di-load dinamis agar
// library tidak membebani bundle awal jika tidak dipakai.
const LazyIconifyIcon = dynamic(
  () => import("@iconify/react").then((m) => m.Icon),
  { ssr: false }
);

const iconCache = new Map<string, SkillIconComponent>();

export function getSkillIcon(
  key: string | null | undefined
): SkillIconComponent | null {
  const iconId = resolveIconifyId(key);
  if (!iconId) return null;

  const cached = iconCache.get(iconId);
  if (cached) return cached;

  const Icon: SkillIconComponent = ({ size, className }) =>
    createElement(LazyIconifyIcon, {
      icon: iconId,
      width: size ?? 24,
      height: size ?? 24,
      className,
    });

  iconCache.set(iconId, Icon);
  return Icon;
}
