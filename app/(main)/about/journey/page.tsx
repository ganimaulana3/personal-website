import JourneyContent from "@/components/about/journey/JourneyContent";
import { getTimelineItems } from "@/lib/timeline-server";

export default async function Journey() {
  const items = await getTimelineItems();
  return <JourneyContent items={items} />;
}
