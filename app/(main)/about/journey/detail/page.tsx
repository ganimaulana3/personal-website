import DetailContent from "@/components/about/journey/detail-journey/DetailContent";
import { getTimelineItems } from "@/lib/timeline-server";
import type { TimelineItemData } from "@/lib/timeline";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function DetailJourney({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const items = await getTimelineItems();

  // Format baru: ?id=<cuid>
  const id = firstParam(params.id);
  let item: TimelineItemData | null = id
    ? (items.find((i) => i.id === id) ?? null)
    : null;

  // Format lama: ?tab=experience|education&item=<index> (index per tipe)
  if (!item) {
    const tab = firstParam(params.tab);
    const indexParam = firstParam(params.item);
    const index = indexParam ? Number.parseInt(indexParam, 10) : NaN;
    if ((tab === "experience" || tab === "education") && Number.isInteger(index)) {
      const type = tab === "education" ? "education" : "career";
      const list = items.filter((i) => i.type === type);
      item = list[index] ?? null;
    }
  }

  return <DetailContent item={item} />;
}
