import AboutContent from "@/components/about/AboutContent";
import { getProfile } from "@/lib/profile";
import { getSkills } from "@/lib/skills-server";
import { getTimelineItems } from "@/lib/timeline-server";
import { getPublishedProjectCount } from "@/lib/projects";
import { earliestTimelineYear } from "@/lib/timeline";

export default async function About() {
  const [profile, timelineItems, skills, projectCount] = await Promise.all([
    getProfile(),
    getTimelineItems(),
    getSkills(),
    getPublishedProjectCount(),
  ]);

  const items = timelineItems ?? [];
  const careerStart = earliestTimelineYear(items, "career");
  const experienceYears =
    careerStart !== null ? new Date().getFullYear() - careerStart : null;

  // Sama seperti home — kirim angka mentah, format di client per locale.
  const stats = {
    projects: projectCount > 0 ? projectCount : undefined,
    experience:
      experienceYears !== null && experienceYears > 0
        ? experienceYears
        : undefined,
  };

  return (
    <AboutContent
      profile={profile}
      timelineItems={timelineItems}
      skills={skills}
      stats={stats}
    />
  );
}
