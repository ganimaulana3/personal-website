import SkillsContent from "@/components/skills/SkillsContent";
import { getSkillsPageData } from "@/lib/skills-server";

export default async function Skills() {
  const data = await getSkillsPageData();
  return <SkillsContent data={data} />;
}
