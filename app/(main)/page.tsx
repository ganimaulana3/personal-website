import { cookies } from "next/headers";
import HomeContent from "@/components/home/HomeContent";
import { getProfile } from "@/lib/profile";
import { LANG_COOKIE_NAME, normalizeLocale } from "@/lib/i18n";

export default async function Home() {
  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get(LANG_COOKIE_NAME)?.value);
  const profile = await getProfile(locale);
  
  return <HomeContent profile={profile} />;
}
