import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import ProjectsContent from "@/components/projects/ProjectsContent";
import { getPublishedProjects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Proyek",
  description:
    "Kumpulan proyek aplikasi web dan mobile yang telah dibangun oleh Gani Maulana.",
};

function ProjectsFallback() {
  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>
      <div className="flex gap-3 overflow-hidden">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-10 w-20 shrink-0 rounded-full" />
        ))}
      </div>
      <div className="flex flex-col gap-5">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-40 w-full rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

async function ProjectsLoader() {
  const projects = await getPublishedProjects();
  return <ProjectsContent projects={projects} />;
}

export default function Projects() {
  return (
    <Suspense fallback={<ProjectsFallback />}>
      <ProjectsLoader />
    </Suspense>
  );
}
