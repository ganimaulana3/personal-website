import type { Metadata } from "next";
import JourneyContent from "@/components/about/journey/JourneyContent";
import { getTimelineItems } from "@/lib/timeline-server";

export const metadata: Metadata = {
  title: "Perjalanan",
  description: "Perjalanan karir dan pendidikan Gani Maulana.",
};

export default async function Journey() {
  const items = await getTimelineItems();
  return <JourneyContent items={items} />;
}
