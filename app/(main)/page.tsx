import { cookies } from "next/headers";
import HomeContent from "@/components/home/HomeContent";
import { getProfile } from "@/lib/profile";
import { getSkills } from "@/lib/skills-server";
import { getTimelineItems } from "@/lib/timeline-server";
import { getPublishedProjectCount } from "@/lib/projects";
import { LANG_COOKIE_NAME, normalizeLocale } from "@/lib/i18n";
import type { TimelineItemData, TimelineType } from "@/lib/timeline";

// Ambil tahun paling awal dari field `year` item timeline
// (format bebas: "2025", "2023 - 2026", dst).
function earliestYear(items: TimelineItemData[], type: TimelineType): number | null {
  let earliest: number | null = null;
  for (const item of items) {
    if (item.type !== type) continue;
    for (const match of item.year.matchAll(/(19|20)\d{2}/g)) {
      const year = Number(match[0]);
      if (earliest === null || year < earliest) earliest = year;
    }
  }
  return earliest;
}

export default async function Home() {
  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get(LANG_COOKIE_NAME)?.value);
  const [profile, timelineItems, skills, projectCount] = await Promise.all([
    getProfile(locale),
    getTimelineItems(),
    getSkills(),
    getPublishedProjectCount(),
  ]);

  const items = timelineItems ?? [];
  const careerStart = earliestYear(items, "career");
  const experienceYears =
    careerStart !== null ? new Date().getFullYear() - careerStart : null;

  // Kirim angka mentah — format "+" / "件以上" dilakukan di client
  // mengikuti locale aktif supaya ganti bahasa langsung smooth.
  const stats = {
    projects: projectCount > 0 ? projectCount : undefined,
    experience:
      experienceYears !== null && experienceYears > 0
        ? experienceYears
        : undefined,
  };

  return (
    <HomeContent
      profile={profile}
      timelineItems={timelineItems}
      skills={skills}
      stats={stats}
    />
  );
}
