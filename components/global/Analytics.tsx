"use client";

import { SpeedInsights } from "@vercel/speed-insights/next";

export default function Analytics() {
  return (
    <SpeedInsights
      beforeSend={(event) => (event.url.includes("/admin") ? null : event)}
    />
  );
}
