"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useI18n } from "@/components/global/I18nProvider";

export default function ToolSeo() {
  const { dict } = useI18n();
  const seo = dict.toolsPdfMerge.seo;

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

      <Link
        href="/tools/slowed-reverb"
        className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-4 transition-colors hover:border-brand/40 dark:border-line dark:bg-ink-900 dark:hover:border-brand-soft/40"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand dark:text-brand-soft">
            {seo.relatedToolEyebrow}
          </p>
          <p className="mt-0.5 text-sm font-semibold text-slate-800 dark:text-slate-100">
            {seo.relatedToolTitle}
          </p>
        </div>
        <ArrowRight className="h-4 w-4 text-slate-400 dark:text-mist/60" />
      </Link>

      <p className="rounded-2xl border border-brand/20 bg-brand/5 px-4 py-3 text-center text-xs font-medium text-slate-600 dark:border-brand-soft/20 dark:bg-brand-soft/10 dark:text-mist/80">
        {seo.privacyNote}
      </p>
    </div>
  );
}
