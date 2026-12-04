import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  toTimelineItemData,
  type TimelineItemData,
  type TimelineType,
} from "@/lib/timeline";

// Query sisi server untuk halaman publik. Locale tidak di-resolve di sini —
// client components memakai resolveTimelineText() dengan locale aktif.
export async function getTimelineItems(): Promise<TimelineItemData[]> {
  "use cache";
  cacheLife("days");
  cacheTag("timeline");

  const items = await prisma.timelineItem.findMany({
    include: { translations: true },
  });

  return items
    .map(toTimelineItemData)
    .sort((a, b) =>
      a.type === b.type
        ? a.sortOrder - b.sortOrder || a.id.localeCompare(b.id)
        : a.type.localeCompare(b.type)
    );
}

export function timelineItemsByType(
  items: TimelineItemData[],
  type: TimelineType
): TimelineItemData[] {
  return items.filter((i) => i.type === type);
}
