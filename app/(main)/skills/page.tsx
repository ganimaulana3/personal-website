import SkillsContent from "@/components/skills/SkillsContent";
import { getSkillsPageData } from "@/lib/skills-server";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata.skills;

export default async function Skills() {
  const data = await getSkillsPageData();
  return <SkillsContent data={data} />;
}
