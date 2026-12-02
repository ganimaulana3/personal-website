import * as SkillIcons from "./SkillIcons";
import type { ComponentType, SVGProps } from "react";

export type SkillIconComponent = ComponentType<
  SVGProps<SVGSVGElement> & { size?: number | string }
>;

// Registry iconKey (String) -> komponen SVG di SkillIcons.tsx.
// iconKey yang tidak dikenal fallback ke ikon default di UI.
export const SKILL_ICON_MAP = SkillIcons as unknown as Record<
  string,
  SkillIconComponent
>;

export const SKILL_ICON_KEYS = Object.keys(SKILL_ICON_MAP)
  .filter((key) => /^[A-Z]/.test(key))
  .sort((a, b) => a.localeCompare(b));

export function getSkillIcon(
  key: string | null | undefined
): SkillIconComponent | null {
  if (!key) return null;
  return SKILL_ICON_MAP[key] ?? null;
}
