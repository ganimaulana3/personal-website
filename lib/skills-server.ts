import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  toSkillCategoryData,
  toSkillData,
  toSkillGroupContent,
  type SkillCategoryData,
  type SkillData,
  type SkillGroupContent,
  type SkillGroupContentRecord,
  type SkillCategoryRecord,
  type SkillRecord,
} from "@/lib/skills";

// Query sisi server untuk halaman publik — sama seperti lib/timeline-server.ts.
// Locale tidak di-resolve di sini; client components memakai
// resolveSkillGroupTitle()/resolveSkillCategoryLabel() dengan locale aktif.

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

async function fetchActiveSkills(): Promise<SkillData[]> {
  const skills = (await prisma.skill.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    include: SKILL_INCLUDE,
  })) as SkillRecord[];

  return skills.map(toSkillData);
}

export async function getSkills(): Promise<SkillData[]> {
  "use cache";
  cacheLife("days");
  cacheTag("skills");
  return fetchActiveSkills();
}

export async function getSkillsPageData(): Promise<{
  categories: SkillCategoryData[];
  groups: SkillGroupContent[];
  skills: SkillData[];
}> {
  "use cache";
  cacheLife("days");
  cacheTag("skills");

  const [groupRecords, categoryRecords, skills] = await Promise.all([
    prisma.skillGroup.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      include: { translations: true },
    }),
    prisma.skillCategory.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      include: { translations: true },
    }),
    fetchActiveSkills(),
  ]);

  const categories = (categoryRecords as SkillCategoryRecord[])
    .map(toSkillCategoryData)
    .filter((c) => c.isActive);

  // Group tanpa skill aktif tidak ditampilkan di halaman publik.
  const groups = (groupRecords as SkillGroupContentRecord[])
    .map((group) =>
      toSkillGroupContent(
        group,
        skills.filter((s) => s.groupId === group.id)
      )
    )
    .filter((g) => g.items.length > 0);

  // Skill aktif tanpa group (groupId null / group non-aktif) tetap
  // ditampilkan di section "Others" supaya tidak hilang dari halaman.
  const groupedIds = new Set(groups.flatMap((g) => g.items.map((i) => i.id)));
  const ungrouped = skills.filter((s) => !groupedIds.has(s.id));
  if (ungrouped.length > 0) {
    groups.push(
      toSkillGroupContent(
        {
          id: "__ungrouped__",
          slug: "others",
          title: "Others",
          translations: [],
        },
        ungrouped
      )
    );
  }

  return { categories, groups, skills };
}
