import type { Locale } from "@/lib/i18n";

// Field utama project sudah berbahasa Indonesia, jadi translasi hanya
// berisi locale non-id (en/jp). Locale "id" selalu fallback ke field utama.
export function pickByLocale<T extends { locale: string }>(
  items: readonly T[] | null | undefined,
  locale: Locale
): T | undefined {
  if (!items || items.length === 0) return undefined;
  if (locale === "id") {
    return items.find((item) => item.locale === "id");
  }
  return (
    items.find((item) => item.locale === locale) ??
    items.find((item) => item.locale === "id") ??
    items.find((item) => item.locale === "en") ??
    items[0]
  );
}
