import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  toSkillCategoryData,
  toSkillData,
  toSkillGroupData,
  type SkillCategoryRecord,
  type SkillGroupRecord,
  type SkillRecord,
} from "@/lib/skills";
import { Skeleton } from "@/components/ui/skeleton";
import { SkillsWorkspace } from "@/components/admin/skills/SkillsWorkspace";

const SKILL_INCLUDE = {
  group: { select: { id: true, slug: true, title: true, isActive: true } },
  category: {
    select: {
      id: true,
      slug: true,
      label: true,
      iconKey: true,
      isActive: true,
    },
  },
} as const;

async function SkillsLoader() {
  await connection();

  const [skills, groups, categories] = await Promise.all([
    prisma.skill.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: SKILL_INCLUDE,
    }),
    prisma.skillGroup.findMany({
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
      include: {
        translations: true,
        _count: { select: { skills: true } },
      },
    }),
    prisma.skillCategory.findMany({
      orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
      include: {
        translations: true,
        _count: { select: { skills: true } },
      },
    }),
  ]);

  return (
    <SkillsWorkspace
      initialSkills={(skills as SkillRecord[]).map(toSkillData)}
      initialGroups={(groups as SkillGroupRecord[]).map(toSkillGroupData)}
      initialCategories={(categories as SkillCategoryRecord[]).map(
        toSkillCategoryData
      )}
    />
  );
}

function SkillsSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-9 w-64" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-8 w-28" />
        </div>
      </div>
      <Skeleton className="h-24 rounded-xl" />
      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-14 rounded-lg" />
        ))}
      </div>
    </div>
  );
}

export default function SkillsPage() {
  return (
    <Suspense fallback={<SkillsSkeleton />}>
      <SkillsLoader />
    </Suspense>
  );
}
