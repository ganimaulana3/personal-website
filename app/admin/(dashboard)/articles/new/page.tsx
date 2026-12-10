import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { Skeleton } from "@/components/ui/skeleton";
import { ArticleEditor } from "@/components/admin/articles/ArticleEditor";
import {
  emptyArticleTranslations,
  type ArticleFormPayload,
} from "../types";

const EMPTY_FORM: ArticleFormPayload = {
  slug: "",
  title: "",
  excerpt: "",
  coverImage: "",
  category: "tutorial",
  tags: [],
  status: "draft",
  isFeatured: false,
  publishedAt: "",
  relatedTool: "",
  relatedProjectSlug: "",
  sortOrder: 0,
  translations: emptyArticleTranslations(),
};

async function NewArticleLoader() {
  await connection();
  const projects = await prisma.project.findMany({
    select: { slug: true, title: true },
    orderBy: { title: "asc" },
  });

  return (
    <div className="mx-auto max-w-6xl">
      <ArticleEditor initialData={EMPTY_FORM} projectSuggestions={projects} />
    </div>
  );
}

export default function NewArticlePage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <NewArticleLoader />
    </Suspense>
  );
}
