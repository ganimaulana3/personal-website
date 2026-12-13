"use client";

import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { GoogleAnalytics } from "@next/third-parties/google";

const isAdmin = (url: string) => url.includes("/admin");

const gaId = process.env.NEXT_PUBLIC_GA_ID;

export default function Analytics() {
  return (
    <>
      <VercelAnalytics
        beforeSend={(event) => (isAdmin(event.url) ? null : event)}
      />
      <SpeedInsights
        beforeSend={(event) => (isAdmin(event.url) ? null : event)}
      />
      {gaId ? <GoogleAnalytics gaId={gaId} /> : null}
    </>
  );
}
