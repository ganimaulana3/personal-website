import { Suspense } from "react";
import { cookies } from "next/headers";
import Navbar from "@/components/global/Navbar";
import ChatFab from "@/components/global/ChatFab";
import Header from "@/components/global/Header";
import Topbar from "@/components/global/Topbar";
import { I18nProvider } from "@/components/global/I18nProvider";
import { LANG_COOKIE_NAME, normalizeLocale } from "@/lib/i18n";

async function LocaleProvider({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get(LANG_COOKIE_NAME)?.value);

  return (
    <I18nProvider initialLocale={locale}>
      <Topbar />
      {/* Header di bagian atas */}
      <Header />
      <div className="relative mx-auto min-h-screen max-w-md overflow-hidden border border-slate-200 px-5 pb-28 pt-6 dark:border-transparent dark:bg-transparent dark:shadow-none md:max-w-6xl md:border-x-0 md:px-8 md:pb-16 md:pt-10">
        {/* Konten utama dari page.tsx akan otomatis masuk ke {children} ini */}
        <main>{children}</main>

        {/* Navbar melayang di bagian bawah */}
        <Navbar />

        {/* Floating action button AI Assistant */}
        <ChatFab />
      </div>
    </I18nProvider>
  );
}

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={null}>
      <LocaleProvider>{children}</LocaleProvider>
    </Suspense>
  );
}
