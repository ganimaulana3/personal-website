import Script from "next/script";
import type { Viewport } from "next";
import { Plus_Jakarta_Sans, Noto_Sans_JP, Geist } from "next/font/google";
import "@/app/globals.css";
import { ThemeProvider } from "@/components/global/theme-provider";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
});

const notoSansJP = Noto_Sans_JP({
  subsets: ["latin"],
  variable: "--font-noto-sans-jp",
});

export const viewport: Viewport = {
  // Saat keyboard virtual terbuka, viewport mengecil dan input chat
  // yang fixed ikut naik di atas keyboard.
  interactiveWidget: "resizes-content",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={cn(plusJakartaSans.variable, notoSansJP.variable, "font-sans", geist.variable)}
      suppressHydrationWarning
    >
      <head />
      <body className="antialiased bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-ink-950 dark:text-slate-50">
        <Script id="theme-init" strategy="beforeInteractive">
          {`(function(){try{if(location.pathname.indexOf("/admin")===0)return;var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}}catch(e){}})()`}
        </Script>
        <Script id="lang-init" strategy="beforeInteractive">
          {`(function(){try{var m=document.cookie.match(/(?:^|; )lang=(id|en|jp)(?:;|$)/);if(m){document.documentElement.lang=m[1]==="jp"?"ja":m[1]}}catch(e){}})()`}
        </Script>
        {/* Devicon CSS (~166KB) tidak lagi di-bundle — di-inject async supaya
            tidak render-blocking. Font devicon tetap lazy-load per icon. */}
        <Script id="devicon-css" strategy="beforeInteractive">
          {`(function(){try{["/devicon.min.css","/devicon-dark.css"].forEach(function(h){var l=document.createElement("link");l.rel="stylesheet";l.href=h;document.head.appendChild(l)})}catch(e){}})()`}
        </Script>
        <ThemeProvider>
          {children}
        </ThemeProvider>
        <SpeedInsights
          beforeSend={(event) =>
            event.url.includes("/admin") ? null : event
          }
        />
      </body>
    </html>
  );
}
