"use client";

import { createElement, type ComponentType } from "react";
import { LayoutGrid } from "lucide-react";
import { DynamicIcon, dynamicIconImports } from "lucide-react/dynamic";

type IconComponent = ComponentType<{ className?: string }>;

const iconCache = new Map<string, IconComponent>();

function toKebabCase(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .replace(/([a-zA-Z])(\d)/g, "$1-$2")
    .toLowerCase();
}

const FallbackLayoutGrid = () =>
  createElement(LayoutGrid, { className: "h-4 w-4" });

// SkillCategory.iconKey menyimpan nama icon Lucide (mis. "Wrench", "Code2")
// — di-load dinamis per icon agar 1.500+ icon Lucide tidak ikut masuk bundle awal.
export function getLucideIcon(
  key: string | null | undefined
): IconComponent | null {
  if (!key) return null;
  const cached = iconCache.get(key);
  if (cached) return cached;

  const kebab = toKebabCase(key);
  if (!(kebab in dynamicIconImports)) return null;

  const Icon: IconComponent = ({ className }) =>
    createElement(DynamicIcon, {
      name: kebab as keyof typeof dynamicIconImports,
      className,
      fallback: FallbackLayoutGrid,
    });

  iconCache.set(key, Icon);
  return Icon;
}
