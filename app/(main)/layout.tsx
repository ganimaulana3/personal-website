import { Suspense } from "react";
import Navbar from "@/components/global/Navbar";
import ChatFab from "@/components/global/ChatFab";
import Header from "@/components/global/Header";
import Topbar from "@/components/global/Topbar";
import { I18nProvider } from "@/components/global/I18nProvider";
import CookieConsent from "@/components/global/CookieConsent";
import { getRequestLocale } from "@/lib/i18n/server";
import { Skeleton } from "@/components/ui/skeleton";

// Fallback untuk boundary locale — sebelumnya null sehingga first paint
// benar-benar kosong sampai stream pertama tiba. Skeleton ringan ini
// menggambarkan kerangka halaman (topbar + konten) untuk mobile & desktop.
function LayoutFallback() {
  return (
    <div className="relative mx-auto min-h-dvh max-w-md px-5 pb-28 pt-6 md:max-w-6xl md:px-8 md:pb-16 md:pt-10">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-8 rounded-full" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>
      </div>
      <div className="mt-8 space-y-4">
        <Skeleton className="h-4 w-32 rounded-full" />
        <Skeleton className="h-9 w-3/4 md:h-14" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-40 w-full rounded-2xl md:h-64" />
        <Skeleton className="h-40 w-full rounded-2xl md:h-64" />
      </div>
    </div>
  );
}

// Locale dibaca dari cookie request di server supaya seluruh HTML (termasuk
// konten client components) langsung dirender dalam bahasa yang benar.
// cookies() adalah runtime API — wajib di dalam Suspense (Cache Components).
async function LocalizedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getRequestLocale();
  return <I18nProvider initialLocale={locale}>{children}</I18nProvider>;
}

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/* Google Consent Mode v2 — default 'denied' harus dieksekusi SEBELUM
          script adsbygoogle supaya consent state terbaca saat tag init.
          CookieConsent.tsx meng-update ke 'granted' saat user setuju. */}
      <script
        dangerouslySetInnerHTML={{
          __html:
            "window.dataLayer=window.dataLayer||[];" +
            "function gtag(){dataLayer.push(arguments);}" +
            "gtag('consent','default',{" +
            "ad_storage:'denied',ad_user_data:'denied'," +
            "ad_personalization:'denied',analytics_storage:'denied'," +
            "functionality_storage:'granted',security_storage:'granted'," +
            "wait_for_update:500});",
        }}
      />
      {/* Google AdSense — hanya di halaman publik, tidak di /admin.
          Raw <script> dirender langsung ke HTML supaya terdeteksi crawler. */}
      {process.env.NEXT_PUBLIC_ADSENSE_CLIENT ? (
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_CLIENT}`}
          crossOrigin="anonymous"
        />
      ) : null}
      <Suspense fallback={<LayoutFallback />}>
        <LocalizedLayout>
          {/* Header/Topbar butuh usePathname() — runtime value, jadi di-stream
              per request sementara konten halaman tetap ikut static shell. */}
          <Suspense fallback={null}>
            <Topbar />
            {/* Header di bagian atas */}
            <Header />
          </Suspense>
          <div className="relative mx-auto min-h-dvh max-w-md overflow-hidden border border-slate-200 px-5 pb-28 pt-6 dark:border-transparent dark:bg-transparent dark:shadow-none md:max-w-6xl md:border-x-0 md:px-8 md:pb-16 md:pt-10">
            {/* Konten utama dari page.tsx akan otomatis masuk ke {children} ini */}
            <main>{children}</main>

            {/* Navbar melayang di bagian bawah */}
            <Suspense fallback={null}>
              <Navbar />

              {/* Floating action button AI Assistant */}
              <ChatFab />

              {/* Banner persetujuan cookie + Consent Mode untuk AdSense */}
              <CookieConsent />
            </Suspense>
          </div>
        </LocalizedLayout>
      </Suspense>
    </>
  );
}
