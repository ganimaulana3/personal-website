import {
  Award,
  BookOpen,
  Briefcase,
  Code,
  Cpu,
  Folder,
  Globe,
  GraduationCap,
  Layers,
  Palette,
  Rocket,
  Sparkles,
  Trophy,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export interface TimelineIconOption {
  key: string;
  label: string;
  icon: LucideIcon;
}

export const TIMELINE_ICONS: TimelineIconOption[] = [
  { key: "briefcase", label: "Briefcase", icon: Briefcase },
  { key: "graduation-cap", label: "Graduation Cap", icon: GraduationCap },
  { key: "rocket", label: "Rocket", icon: Rocket },
  { key: "code", label: "Code", icon: Code },
  { key: "palette", label: "Palette", icon: Palette },
  { key: "folder", label: "Folder", icon: Folder },
  { key: "award", label: "Award", icon: Award },
  { key: "globe", label: "Globe", icon: Globe },
  { key: "book-open", label: "Book Open", icon: BookOpen },
  { key: "cpu", label: "CPU", icon: Cpu },
  { key: "layers", label: "Layers", icon: Layers },
  { key: "sparkles", label: "Sparkles", icon: Sparkles },
  { key: "trophy", label: "Trophy", icon: Trophy },
  { key: "wrench", label: "Wrench", icon: Wrench },
];

const ICON_MAP = new Map<string, LucideIcon>(
  TIMELINE_ICONS.map((opt) => [opt.key, opt.icon])
);

export const TIMELINE_ICON_KEYS = TIMELINE_ICONS.map((opt) => opt.key);

export function isValidTimelineIcon(key: string): boolean {
  return ICON_MAP.has(key);
}

export function getTimelineIcon(key: string): LucideIcon {
  return ICON_MAP.get(key) ?? Folder;
}
