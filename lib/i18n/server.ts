import { cookies } from "next/headers";
import { LANG_COOKIE_NAME, normalizeLocale, type Locale } from "@/lib/i18n";

// Resolve locale dari cookie request di server supaya HTML yang di-render
// (SSR/streaming) sudah memakai bahasa yang benar — tidak ada flash "id"
// sebelum client membaca cookie. Harus dipanggil di dalam <Suspense>.
export async function getRequestLocale(): Promise<Locale> {
  const store = await cookies();
  return normalizeLocale(store.get(LANG_COOKIE_NAME)?.value);
}
