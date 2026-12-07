"use client";

import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

const isAdmin = (url: string) => url.includes("/admin");

export default function Analytics() {
  return (
    <>
      <VercelAnalytics
        beforeSend={(event) => (isAdmin(event.url) ? null : event)}
      />
      <SpeedInsights
        beforeSend={(event) => (isAdmin(event.url) ? null : event)}
      />
    </>
  );
}
