import Script from "next/script";
import type { Viewport } from "next";
import { Geist } from "next/font/google";
import "@/app/globals.css";
import { ThemeProvider } from "@/components/global/theme-provider";
import Analytics from "@/components/global/Analytics";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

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
      className={cn(geist.variable, "font-sans")}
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
        {/* Preload background laptop kartu About (hanya halaman home) —
            ditaruh di head supaya fetch mulai sejak parse HTML, tidak menunggu
            konten HomeContent yang bisa di-stream lebih lambat. */}
        <Script id="laptop-preload" strategy="beforeInteractive">
          {`(function(){try{if(location.pathname!=="/")return;var t=localStorage.getItem("theme");var dark=t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches);var href=dark?"/_next/image?url=%2Fimages%2Fdark%2Fbg-laptop-dark.png&w=1080&q=75":"/_next/image?url=%2Fimages%2Flight%2Fbg-laptop-light.png&w=1080&q=75";var l=document.createElement("link");l.rel="preload";l.as="image";l.href=href;l.setAttribute("fetchpriority","high");document.head.appendChild(l)}catch(e){}})()`}
        </Script>
        {/* Devicon CSS (~166KB) tidak lagi di-bundle — di-inject async supaya
            tidak render-blocking. Font devicon tetap lazy-load per icon. */}
        <Script id="devicon-css" strategy="beforeInteractive">
          {`(function(){try{["/devicon.min.css","/devicon-dark.css"].forEach(function(h){var l=document.createElement("link");l.rel="stylesheet";l.href=h;document.head.appendChild(l)})}catch(e){}})()`}
        </Script>
        <ThemeProvider>
          {children}
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
