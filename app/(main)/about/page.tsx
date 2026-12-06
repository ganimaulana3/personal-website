import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/skeleton";
import AboutContent from "@/components/about/AboutContent";
import { getProfile } from "@/lib/profile";
import { getSkills } from "@/lib/skills-server";
import { getTimelineItems } from "@/lib/timeline-server";
import { getPublishedProjectCount } from "@/lib/projects";
import { earliestTimelineYear } from "@/lib/timeline";
import { getCurrentYear } from "@/lib/date-server";
import { idDictionary } from "@/lib/i18n/id";

export const metadata: Metadata = {
  title: "Tentang Saya",
  description: idDictionary.home.aboutText,
};

function AboutFallback() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 md:space-y-8">
      {/* Hero: teks kiri + foto kanan */}
      <div className="relative">
        <div className="flex max-w-[235px] flex-col space-y-2 sm:max-w-md md:max-w-xl md:space-y-2.5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-9 w-full sm:h-14 md:h-20" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
        </div>
        <Skeleton className="absolute right-0 top-1/2 hidden h-52 w-52 -translate-y-1/2 rounded-full sm:block sm:h-80 sm:w-80 md:h-[420px] md:w-[420px]" />
      </div>

      {/* Badges */}
      <div className="flex flex-wrap gap-2.5 sm:gap-3">
        <Skeleton className="h-8 w-28 rounded-full" />
        <Skeleton className="h-8 w-36 rounded-full" />
      </div>

      {/* Stats card */}
      <Skeleton className="h-36 rounded-2xl sm:h-44" />

      {/* Story */}
      <div className="space-y-3">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>

      {/* Career & education cards */}
      <div className="grid gap-4 sm:grid-cols-2 md:gap-6">
        <Skeleton className="h-48 rounded-2xl" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>

      {/* CTA banner */}
      <Skeleton className="h-24 rounded-2xl" />
    </div>
  );
}

async function AboutLoader() {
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

export default function About() {
  return (
    <Suspense fallback={<AboutFallback />}>
      <AboutLoader />
    </Suspense>
  );
}
