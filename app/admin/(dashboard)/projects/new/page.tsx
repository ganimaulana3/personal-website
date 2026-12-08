import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { ProjectForm } from "@/components/admin/projects/ProjectForm";
import { emptyProjectTranslations, type ProjectFormPayload } from "../types";
import { getProjectFeatureCategories } from "@/lib/projects";

const EMPTY_FORM: ProjectFormPayload = {
  slug: "",
  title: "",
  description: "",
  category: "web",
  thumbnail: "",
  link: "",
  featured: false,
  videoUrl: "",
  videoDuration: "",
  startDate: "",
  role: "",
  isPublished: true,
  sortOrder: 0,
  images: [],
  tags: [],
  features: [],
  translations: emptyProjectTranslations(),
};

export default async function NewProjectPage() {
  await connection();
  const [existingTags, featureCategories] = await Promise.all([
    prisma.projectTag.findMany({
      select: { name: true },
      distinct: ["name"],
      orderBy: { name: "asc" },
    }),
    getProjectFeatureCategories(),
  ]);

  return (
    <div className="mx-auto max-w-6xl">
      <ProjectForm
        initialData={EMPTY_FORM}
        tagSuggestions={existingTags.map((t) => t.name)}
        featureCategories={featureCategories}
      />
    </div>
  );
}
