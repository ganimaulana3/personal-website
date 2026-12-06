import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import DetailContent from "@/components/projects/detail/DetailContent";
import { getProjectBySlug } from "@/lib/projects";
import { idDictionary } from "@/lib/i18n/id";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    return {
      title: "Proyek Tidak Ditemukan",
      description: idDictionary.meta.description,
    };
  }

  return {
    title: project.title,
    description: project.description || idDictionary.meta.description,
  };
}

function DetailSkeleton() {
  return (
    <div className="space-y-8">
      <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-20 rounded-2xl" />
        <Skeleton className="h-20 rounded-2xl" />
        <Skeleton className="h-20 rounded-2xl" />
      </div>
    </div>
  );
}

async function ProjectDetailLoader({ slug }: { slug: string }) {
  const project = await getProjectBySlug(slug);
  if (!project) notFound();
  return <DetailContent project={project} />;
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      {params.then(({ slug }) => <ProjectDetailLoader slug={slug} />)}
    </Suspense>
  );
}
