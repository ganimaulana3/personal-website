import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import HomeContent from "@/components/home/HomeContent";
import { getProfile } from "@/lib/profile";
import { getSkills } from "@/lib/skills-server";
import { getTimelineItems } from "@/lib/timeline-server";
import { getPublishedProjectCount } from "@/lib/projects";
import { earliestTimelineYear } from "@/lib/timeline";
import { getCurrentYear } from "@/lib/date-server";

function HomeFallback() {
  return (
    <div className="space-y-10 md:space-y-16">
      {/* Hero */}
      <section className="flex items-center gap-5 md:grid md:grid-cols-[1.15fr_0.85fr] md:items-center md:gap-12">
        <div className="min-w-0 flex-1 space-y-3">
          <Skeleton className="h-5 w-40 rounded-full" />
          <Skeleton className="h-9 w-3/4 md:h-14" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
        <Skeleton className="mx-auto h-28 w-28 shrink-0 rounded-full md:h-80 md:w-80" />
      </section>

      {/* Social */}
      <div className="flex gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-10 rounded-full" />
        ))}
      </div>

      {/* CTA desktop */}
      <div className="hidden gap-3 md:flex">
        <Skeleton className="h-11 w-32 rounded-full" />
        <Skeleton className="h-11 w-32 rounded-full" />
        <Skeleton className="h-11 w-32 rounded-full" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 md:gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-2xl md:h-24" />
        ))}
      </div>

      {/* CTA mobile */}
      <div className="grid grid-cols-3 gap-2 md:hidden">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-9 rounded-full" />
        ))}
      </div>

      {/* Section cards */}
      <div className="gap-4 md:columns-2 md:gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton
            key={i}
            className="mb-4 h-48 break-inside-avoid rounded-2xl md:mb-6"
          />
        ))}
      </div>
    </div>
  );
}

async function HomeLoader() {
  const [profile, timelineItems, skills, projectCount, currentYear] =
    await Promise.all([
      getProfile(),
      getTimelineItems(),
      getSkills(),
      getPublishedProjectCount(),
      getCurrentYear(),
    ]);

  const items = timelineItems ?? [];
  const careerStart = earliestTimelineYear(items, "career");
  const experienceYears =
    careerStart !== null ? currentYear - careerStart : null;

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

export default function Home() {
  return (
    <Suspense fallback={<HomeFallback />}>
      <HomeLoader />
    </Suspense>
  );
}
