"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useI18n } from "./I18nProvider";

const COOKIE_NAME = "cookie-consent";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 180; // 6 bulan

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

// Google Consent Mode v2 — sinkron dengan default 'denied' yang dipasang
// sebelum script adsbygoogle di app/(main)/layout.tsx.
function updateGoogleConsent(granted: boolean) {
  const state = granted ? "granted" : "denied";
  window.gtag?.("consent", "update", {
    ad_storage: state,
    ad_user_data: state,
    ad_personalization: state,
    analytics_storage: state,
  });
}

function readConsent(): string | null {
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${COOKIE_NAME}=`));
  return match ? decodeURIComponent(match.split("=")[1]) : null;
}

function writeConsent(value: "accepted" | "declined") {
  document.cookie = `${COOKIE_NAME}=${value}; path=/; max-age=${MAX_AGE_SECONDS}; SameSite=Lax`;
}

export default function CookieConsent() {
  const { dict } = useI18n();
  const t = dict.cookieConsent;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (!readConsent()) setVisible(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  if (!visible) return null;

  const choose = (value: "accepted" | "declined") => {
    writeConsent(value);
    updateGoogleConsent(value === "accepted");
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={t.title}
      className="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-4 shadow-lg dark:border-line dark:bg-ink-900 md:inset-x-auto md:right-8 md:bottom-8 md:w-[26rem]"
    >
      <p className="text-sm font-semibold text-slate-900 dark:text-white">
        {t.title}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-mist">
        {t.description}{" "}
        <Link
          href="/privacy"
          className="font-medium text-brand underline decoration-brand/40 underline-offset-2 hover:decoration-brand dark:text-brand-soft"
        >
          {t.learnMore}
        </Link>
      </p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => choose("declined")}
          className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-line dark:text-mist dark:hover:bg-ink-800"
        >
          {t.decline}
        </button>
        <button
          type="button"
          onClick={() => choose("accepted")}
          className="flex-1 rounded-xl bg-brand px-3 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 dark:bg-brand-soft dark:text-slate-900"
        >
          {t.accept}
        </button>
      </div>
    </div>
  );
}
