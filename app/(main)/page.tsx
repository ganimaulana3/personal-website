import { cookies } from "next/headers";
import HomeContent from "@/components/home/HomeContent";
import { getProfile } from "@/lib/profile";
import { getSkills } from "@/lib/skills-server";
import { getTimelineItems } from "@/lib/timeline-server";
import { LANG_COOKIE_NAME, normalizeLocale } from "@/lib/i18n";

export default async function Home() {
  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get(LANG_COOKIE_NAME)?.value);
  const [profile, timelineItems, skills] = await Promise.all([
    getProfile(locale),
    getTimelineItems(),
    getSkills(),
  ]);
  
  return <HomeContent profile={profile} timelineItems={timelineItems} skills={skills} />;
}
