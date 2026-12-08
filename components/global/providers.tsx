"use client";

import { ProgressProvider } from "@bprogress/next/app";
import { ThemeProvider } from "@/components/global/theme-provider";
import SmoothScroll from "@/components/global/SmoothScroll";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <SmoothScroll />
      <ProgressProvider
        height="3px"
        color="var(--color-brand)"
        options={{ showSpinner: false }}
        shallowRouting
      >
        {children}
      </ProgressProvider>
    </ThemeProvider>
  );
}
