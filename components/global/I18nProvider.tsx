"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  DEFAULT_LOCALE,
  LANG_COOKIE_NAME,
  getDictionary,
  htmlLang,
  normalizeLocale,
  type Dictionary,
  type Locale,
} from "@/lib/i18n";

interface I18nContextValue {
  locale: Locale;
  dict: Dictionary;
  setLocale: (nextLocale: Locale) => void;
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

// Locale dibaca dari cookie di client supaya halaman bisa di-prerender
// penuh (tanpa cookies() di server). getServerSnapshot mengembalikan
// DEFAULT_LOCALE saat SSR/hydration; setelah mount React membaca cookie
// asli dan re-render sinkron sebelum paint — tidak ada flash bahasa.
const localeListeners = new Set<() => void>();
let localeCache: Locale | null = null;

function readLocaleCookie(): Locale {
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${LANG_COOKIE_NAME}=(id|en|jp)(?:;|$)`)
  );
  return normalizeLocale(match?.[1]);
}

function subscribeLocale(onStoreChange: () => void) {
  localeListeners.add(onStoreChange);
  return () => {
    localeListeners.delete(onStoreChange);
  };
}

function getLocaleSnapshot(): Locale {
  localeCache ??= readLocaleCookie();
  return localeCache;
}

function getLocaleServerSnapshot(): Locale {
  return DEFAULT_LOCALE;
}

function clearLegacyGoogleTranslateCookies() {
  if (typeof document === "undefined" || !document.cookie.includes("googtrans=")) {
    return;
  }

  const hostname = window.location.hostname;
  const domains: Array<string | undefined> = [undefined];
  const isIp =
    /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname) || hostname.includes(":");

  if (isIp || hostname === "localhost") {
    if (hostname) domains.push(hostname);
  } else {
    const parts = hostname.split(".").filter(Boolean);
    for (let i = 0; i <= Math.max(0, parts.length - 2); i++) {
      const domain = parts.slice(i).join(".");
      domains.push(domain, `.${domain}`);
    }
  }

  for (const domain of domains) {
    const domainAttr = domain ? `; domain=${domain}` : "";
    document.cookie = `googtrans=; path=/${domainAttr}; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0`;
  }
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(
    subscribeLocale,
    getLocaleSnapshot,
    getLocaleServerSnapshot
  );

  useEffect(() => {
    document.documentElement.lang = htmlLang(locale);
  }, [locale]);

  const setLocale = useCallback(
    (nextLocale: Locale) => {
      if (nextLocale === locale) return;

      localeCache = nextLocale;
      document.cookie = `${LANG_COOKIE_NAME}=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;
      clearLegacyGoogleTranslateCookies();
      document.documentElement.lang = htmlLang(nextLocale);
      localeListeners.forEach((listener) => listener());
    },
    [locale]
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      dict: getDictionary(locale),
      setLocale,
    }),
    [locale, setLocale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n harus digunakan di dalam I18nProvider");
  }
  return context;
}
