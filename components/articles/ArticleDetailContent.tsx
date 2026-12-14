"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  Clock,
  Copy,
  FolderKanban,
  List,
  Share2,
  Star,
  Wrench,
} from "lucide-react";
import { useI18n } from "@/components/global/I18nProvider";
import { SITE_URL } from "@/lib/seo";
import { BlurFade } from "@/components/magicui/blur-fade";
import {
  formatArticleDate,
  type ArticleSummary,
  type ResolvedArticleContent,
  type TocHeading,
} from "@/lib/articles";

interface ArticleDetailContentProps {
  article: ArticleSummary;
  resolved: ResolvedArticleContent;
  sanitizedHtml: string;
  toc: TocHeading[];
}

export default function ArticleDetailContent({
  article,
  resolved,
  sanitizedHtml,
  toc,
}: ArticleDetailContentProps) {
  const { locale, dict } = useI18n();
  const a = dict.articles;
  const [copied, setCopied] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const shareButtonRef = useRef<HTMLButtonElement>(null);
  const [shareMenuPos, setShareMenuPos] = useState<{
    top: number;
    right: number;
  } | null>(null);

  // Menu dirender via portal ke <body> supaya tidak terjebak di stacking
  // context BlurFade (transform/filter) — kalau tidak, tertutup konten
  // artikel yang muncul belakangan di DOM.
  useEffect(() => {
    if (!shareOpen) return;
    const close = () => setShareOpen(false);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [shareOpen]);

  function toggleShareMenu() {
    if (shareOpen) {
      setShareOpen(false);
      return;
    }
    const rect = shareButtonRef.current?.getBoundingClientRect();
    if (rect) {
      setShareMenuPos({
        top: rect.bottom + 6,
        right: window.innerWidth - rect.right,
      });
    }
    setShareOpen(true);
  }

  const dateLabel = formatArticleDate(
    article.publishedAt ?? article.createdAt,
    locale
  );
  const categoryLabel =
    a.filters[article.category as keyof typeof a.filters] ?? article.category;

  // Selalu bagikan URL kanonik produksi — location.href bisa jadi
  // localhost/IP LAN saat development.
  const shareUrl = `${SITE_URL}/articles/${article.slug}`;
  const shareTitle = resolved.title;
  const shareText = resolved.excerpt
    ? `${resolved.title} — ${resolved.excerpt}`
    : resolved.title;
  const canNativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(shareText);
  const shareTargets: Array<{
    label: string;
    href: string;
    icon: keyof typeof BRAND_ICON_PATHS;
    iconClassName: string;
  }> = [
    {
      label: "X",
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`,
      icon: "x",
      iconClassName: "text-slate-900 dark:text-white",
    },
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${shareTitle}\n${shareUrl}`)}`,
      icon: "whatsapp",
      iconClassName: "text-[#25D366]",
    },
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      icon: "facebook",
      iconClassName: "text-[#1877F2]",
    },
    {
      label: "Telegram",
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
      icon: "telegram",
      iconClassName: "text-[#229ED9]",
    },
  ];

  async function copyShareLink() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        // Fallback untuk non-secure context (http://IP-LAN) di mana
        // navigator.clipboard tidak tersedia.
        const textarea = document.createElement("textarea");
        textarea.value = shareUrl;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.top = "0";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        textarea.remove();
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard benar-benar tidak tersedia — tidak ada aksi lebih lanjut
    } finally {
      setShareOpen(false);
    }
  }

  function openShareTarget(href: string) {
    window.open(href, "_blank", "noopener,noreferrer");
    setShareOpen(false);
  }

  async function nativeShare() {
    setShareOpen(false);
    try {
      await navigator.share({
        title: shareTitle,
        text: shareText,
        url: shareUrl,
      });
    } catch (error) {
      // User membatalkan share sheet — jangan fallback ke clipboard.
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
      void copyShareLink();
    }
  }

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <BlurFade delay={0.04}>
        <div className="space-y-4">
          <Link
            href="/articles"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-brand-deep dark:text-mist dark:hover:text-brand-soft"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {a.backToList}
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand-deep dark:text-brand-soft">
              {categoryLabel}
            </span>
            {article.isFeatured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                <Star className="h-3 w-3 fill-current" />
                {a.featured}
              </span>
            )}
          </div>

          <h1 className="text-2xl font-bold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            {resolved.title}
          </h1>

          {resolved.excerpt && (
            <p className="text-base leading-relaxed text-slate-600 dark:text-mist sm:text-lg">
              {resolved.excerpt}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-y border-slate-200 py-3 text-xs text-slate-500 dark:border-line dark:text-mist">
            <div className="flex flex-wrap items-center gap-4">
              {dateLabel && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  {dateLabel}
                </span>
              )}
              {article.readingTime && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  {a.readingTime.replace("{min}", String(article.readingTime))}
                </span>
              )}
            </div>

            <button
              ref={shareButtonRef}
              type="button"
              onClick={toggleShareMenu}
              aria-expanded={shareOpen}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-line dark:bg-surface dark:text-slate-200 dark:hover:bg-surface-2"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  {a.copied}
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  {a.share}
                </>
              )}
            </button>

            {shareOpen &&
              shareMenuPos &&
              createPortal(
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShareOpen(false)}
                  />
                  <div
                    className="fixed z-50 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg dark:border-line dark:bg-surface"
                    style={{ top: shareMenuPos.top, right: shareMenuPos.right }}
                  >
                    <button
                      type="button"
                      onClick={copyShareLink}
                      className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 dark:text-mist dark:hover:bg-surface-2"
                    >
                      <Copy className="h-3.5 w-3.5 shrink-0" />
                      {a.copyLink}
                    </button>
                    {shareTargets.map((target) => (
                      <button
                        type="button"
                        key={target.label}
                        onClick={() => openShareTarget(target.href)}
                        className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 dark:text-mist dark:hover:bg-surface-2"
                      >
                        <BrandIcon
                          name={target.icon}
                          className={`h-3.5 w-3.5 shrink-0 ${target.iconClassName}`}
                        />
                        {target.label}
                      </button>
                    ))}
                    {canNativeShare && (
                      <button
                        type="button"
                        onClick={nativeShare}
                        className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 dark:text-mist dark:hover:bg-surface-2"
                      >
                        <Share2 className="h-3.5 w-3.5 shrink-0" />
                        {dict.nav.menu}
                      </button>
                    )}
                  </div>
                </>,
                document.body
              )}
          </div>
        </div>
      </BlurFade>

      {article.coverImage && (
        <BlurFade delay={0.08}>
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-line dark:bg-surface-2">
            <Image
              src={article.coverImage}
              alt={resolved.title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          </div>
        </BlurFade>
      )}

      {toc.length >= 2 && (
        <BlurFade delay={0.1}>
          <nav
            aria-label={a.tocTitle}
            className="rounded-2xl border border-slate-200 bg-white/80 p-5 dark:border-line dark:bg-surface/80"
          >
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-mist">
              <List className="h-3.5 w-3.5" />
              {a.tocTitle}
            </div>
            <ul className="space-y-1.5 text-sm">
              {toc.map((heading) => (
                <li
                  key={heading.id}
                  className={heading.level === 3 ? "pl-4" : undefined}
                >
                  <a
                    href={`#${heading.id}`}
                    className="text-slate-600 transition-colors hover:text-brand-deep dark:text-mist dark:hover:text-brand-soft"
                  >
                    {heading.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </BlurFade>
      )}

      <BlurFade delay={0.12}>
        <div
          className="article-content"
          dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
        />
      </BlurFade>

      {article.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-6 dark:border-line">
          {article.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 dark:border-line dark:bg-surface dark:text-mist"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {(article.relatedTool || article.relatedProjectSlug) && (
        <div className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-6 dark:border-line sm:grid-cols-2">
          {article.relatedTool && (
            <Link
              href={`/tools/${article.relatedTool}`}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-brand/50 dark:border-line dark:bg-surface dark:hover:border-brand/50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand-deep dark:text-brand-soft">
                  <Wrench className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-mist">
                    {a.relatedToolLabel}
                  </p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {a.relatedToolCta} ({article.relatedTool})
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand" />
            </Link>
          )}

          {article.relatedProjectSlug && (
            <Link
              href={`/projects/${article.relatedProjectSlug}`}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-brand/50 dark:border-line dark:bg-surface dark:hover:border-brand/50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand-deep dark:text-brand-soft">
                  <FolderKanban className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-mist">
                    {a.relatedProjectLabel}
                  </p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {a.relatedProjectCta}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand" />
            </Link>
          )}
        </div>
      )}
    </article>
  );
}

// Path SVG brand resmi (simple-icons) — inline supaya tidak ada request
// eksternal dan tetap tampil di offline.
const BRAND_ICON_PATHS = {
  x: "M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z",
  whatsapp:
    "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z",
  facebook:
    "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z",
  telegram:
    "M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z",
} as const;

function BrandIcon({
  name,
  className,
}: {
  name: keyof typeof BRAND_ICON_PATHS;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d={BRAND_ICON_PATHS[name]} />
    </svg>
  );
}
