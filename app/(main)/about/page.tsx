import AboutContent from "@/components/about/AboutContent";
import { getSkills } from "@/lib/skills-server";
import { getTimelineItems } from "@/lib/timeline-server";

export default async function About() {
  const [timelineItems, skills] = await Promise.all([
    getTimelineItems(),
    getSkills(),
  ]);
  return <AboutContent timelineItems={timelineItems} skills={skills} />;
}
