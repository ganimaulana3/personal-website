import type { Metadata } from "next";
import SkillsContent from "@/components/skills/SkillsContent";
import { getSkillsPageData } from "@/lib/skills-server";

export const metadata: Metadata = {
  title: "Keahlian",
  description:
    "Daftar keahlian teknis, bahasa pemrograman, framework, dan tools yang dikuasai oleh Gani Maulana.",
};

export default async function Skills() {
  const data = await getSkillsPageData();
  return <SkillsContent data={data} />;
}
