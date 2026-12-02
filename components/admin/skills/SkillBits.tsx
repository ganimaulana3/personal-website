"use client";

import { createElement } from "react";
import { CircleHelp } from "lucide-react";
import { cn } from "cn";
import { getSkillIcon } from "@/components/skills/skillIconRegistry";
import type { SkillCategoryRef, SkillData } from "@/lib/skills";

export function SkillIcon({
  iconKey,
  className,
  size = 24,
}: {
  iconKey: string | null | undefined;
  className?: string;
  size?: number;
}) {
  const Icon = getSkillIcon(iconKey);
  if (Icon) {
    return createElement(Icon, { size, className });
  }
  return <CircleHelp size={size} className={cn("text-muted-foreground", className)} />;
}

export function LevelBar({ level, className }: { level: number; className?: string }) {
  const clamped = Math.min(100, Math.max(0, level));
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted sm:w-28">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${clamped}%` }}
        />
      </div>
      <span className="w-8 text-right font-mono text-[11px] text-muted-foreground">
        {clamped}%
      </span>
    </div>
  );
}

function hexWithAlpha(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Preview badge AboutContent: badge text + warna hex (inline style agar tidak
// bergantung pada class Tailwind dinamis).
export function BadgePreview({
  badge,
  color,
  className,
}: {
  badge: string | null;
  color: string | null;
  className?: string;
}) {
  if (!badge && !color) {
    return <span className="text-xs text-muted-foreground/50">—</span>;
  }
  const validColor = color && /^#[0-9a-fA-F]{3,6}$/.test(color) ? color : null;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-bold",
        className
      )}
      style={
        validColor
          ? {
              backgroundColor: hexWithAlpha(validColor, 0.15),
              color: validColor,
            }
          : { backgroundColor: "var(--muted)", color: "var(--muted-foreground)" }
      }
    >
      {badge || "?"}
    </span>
  );
}

export function UncategorizedPill({
  label = "Uncategorized",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-dashed px-2 py-0.5 text-[10px] font-medium text-muted-foreground",
        className
      )}
    >
      <CircleHelp className="size-3" />
      {label}
    </span>
  );
}

export function RelationPill({
  label,
  inactive,
  icon,
}: {
  label: string;
  inactive?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground",
        inactive && "opacity-60 line-through decoration-muted-foreground/50"
      )}
      title={inactive ? `${label} (inactive)` : label}
    >
      {icon}
      {label}
      {inactive && <span className="text-[8px] uppercase">off</span>}
    </span>
  );
}

export function skillRelationLabel(skill: SkillData): {
  group: string | null;
  groupInactive: boolean;
  category: string | null;
  categoryInactive: boolean;
  categoryIcon: string | null;
} {
  return {
    group: skill.group?.title ?? null,
    groupInactive: skill.group ? !skill.group.isActive : false,
    category: skill.category?.label ?? null,
    categoryInactive: skill.category ? !skill.category.isActive : false,
    categoryIcon: skill.category?.iconKey ?? null,
  };
}

export type { SkillCategoryRef };
