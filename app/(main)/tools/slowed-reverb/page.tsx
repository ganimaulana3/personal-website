import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import SlowedReverbTool from "@/components/tools/slowed-reverb/SlowedReverbTool";
import { pageMetadata } from "@/lib/seo";
import { getRequestLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n";

export const metadata = pageMetadata.tools;

function ToolFallback() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 pb-6 pt-4">
      <div className="flex flex-col items-center gap-3 text-center">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-72" />
      </div>
      <Skeleton className="h-44 w-full rounded-2xl" />
    </div>
  );
}

// Konten SEO statis (cara pakai + FAQ) dirender server-side per locale
// supaya tetap ter-index meski tool-nya client-heavy.
async function ToolSeo() {
  const locale = await getRequestLocale();
  const seo = getDictionary(locale).tools.seo;

  return (
    <div className="mx-auto mt-10 flex w-full max-w-3xl flex-col gap-8">
      <section>
        <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">
          {seo.howTitle}
        </h2>
        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {seo.steps.map((step, i) => (
            <li
              key={step.title}
              className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-line dark:bg-ink-900"
            >
              <span className="mb-2 flex h-7 w-7 items-center justify-center rounded-full bg-brand/10 text-xs font-bold text-brand dark:bg-brand-soft/10 dark:text-brand-soft">
                {i + 1}
              </span>
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {step.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-mist/70">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">
          {seo.faqTitle}
        </h2>
        <div className="flex flex-col gap-3">
          {seo.faq.map((item) => (
            <details
              key={item.q}
              className="group rounded-2xl border border-slate-200 bg-white px-4 py-3 open:pb-4 dark:border-line dark:bg-ink-900"
            >
              <summary className="cursor-pointer list-none text-sm font-semibold text-slate-800 marker:hidden dark:text-slate-100">
                {item.q}
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-mist/80">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      <p className="rounded-2xl border border-brand/20 bg-brand/5 px-4 py-3 text-center text-xs font-medium text-slate-600 dark:border-brand-soft/20 dark:bg-brand-soft/10 dark:text-mist/80">
        {seo.privacyNote}
      </p>
    </div>
  );
}

export default function SlowedReverbPage() {
  return (
    <>
      <Suspense fallback={<ToolFallback />}>
        <SlowedReverbTool />
      </Suspense>
      <Suspense fallback={null}>
        <ToolSeo />
      </Suspense>
    </>
  );
}
