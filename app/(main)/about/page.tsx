import AboutContent from "@/components/about/AboutContent";
import { getTimelineItems } from "@/lib/timeline-server";

export default async function About() {
  const timelineItems = await getTimelineItems();
  return <AboutContent timelineItems={timelineItems} />;
}
