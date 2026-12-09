import Script from "next/script";
import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "@/app/globals.css";
import Providers from "@/components/global/providers";
import Analytics from "@/components/global/Analytics";
import { siteMetadata, websiteJsonLd } from "@/lib/seo";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = siteMetadata;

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
      className={cn(
        geist.variable,
        "font-sans scrollbar-thin scrollbar-track-transparent scrollbar-thumb-slate-300 hover:scrollbar-thumb-slate-400 dark:scrollbar-thumb-slate-600 dark:hover:scrollbar-thumb-slate-500"
      )}
      suppressHydrationWarning
    >
      <body className="antialiased bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-ink-950 dark:text-slate-50">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <Script id="theme-init" strategy="beforeInteractive">
          {`(function(){try{if(location.pathname.indexOf("/admin")===0)return;var t=localStorage.getItem("theme");if(t==="dark"){document.documentElement.classList.add("dark")}}catch(e){}})()`}
        </Script>
        <Script id="lang-init" strategy="beforeInteractive">
          {`(function(){try{var m=document.cookie.match(/(?:^|; )lang=(id|en|jp)(?:;|$)/);if(m){document.documentElement.lang=m[1]==="jp"?"ja":m[1]}}catch(e){}})()`}
        </Script>
        <Providers>{children}</Providers>
        <Analytics />
      </body>
    </html>
  );
}
