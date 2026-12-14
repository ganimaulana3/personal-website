import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import ArticleDetailContent from "@/components/articles/ArticleDetailContent";
import { getArticleBySlug } from "@/lib/articles-server";
import { resolveArticleLocale } from "@/lib/articles";
import { sanitizeArticleHtml } from "@/lib/article-sanitize";
import { highlightCodeBlocks } from "@/lib/code-highlight";
import { getRequestLocale } from "@/lib/i18n/server";
import { createPageMetadata, SITE_DESCRIPTION } from "@/lib/seo";

const BASE_URL = "https://www.ganii.my.id";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return createPageMetadata("Artikel Tidak Ditemukan", SITE_DESCRIPTION);
  }

  const resolved = resolveArticleLocale(article, "id");
  const base = createPageMetadata(
    resolved.seoTitle,
    resolved.seoDesc || SITE_DESCRIPTION
  );

  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      type: "article",
      publishedTime: article.publishedAt ?? article.createdAt,
      modifiedTime: article.updatedAt,
      ...(article.coverImage ? { images: [article.coverImage] } : {}),
    },
  };
}

function ArticleDetailSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="space-y-4">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-6 w-24 rounded-full" />
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-5 w-full" />
      </div>
      <Skeleton className="aspect-[16/9] w-full rounded-2xl" />
      <div className="space-y-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-4/5" />
      </div>
    </div>
  );
}

async function ArticleDetailLoader({ slug }: { slug: string }) {
  const [article, locale] = await Promise.all([
    getArticleBySlug(slug),
    getRequestLocale(),
  ]);
  if (!article) notFound();

  const resolved = resolveArticleLocale(article, locale);
  const { html, toc } = sanitizeArticleHtml(resolved.content);
  const articleUrl = `${BASE_URL}/articles/${article.slug}`;

  const blogPostingJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: resolved.seoTitle,
    description: resolved.seoDesc ?? undefined,
    image: article.coverImage
      ? article.coverImage.startsWith("http")
        ? article.coverImage
        : `${BASE_URL}${article.coverImage}`
      : undefined,
    datePublished: article.publishedAt ?? article.createdAt,
    dateModified: article.updatedAt,
    url: articleUrl,
    mainEntityOfPage: articleUrl,
    author: {
      "@type": "Person",
      name: "Gani Maulana",
      url: BASE_URL,
    },
    publisher: {
      "@type": "Person",
      name: "Gani Maulana",
      url: BASE_URL,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Beranda",
        item: BASE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Artikel",
        item: `${BASE_URL}/articles`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: resolved.title,
        item: articleUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(blogPostingJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd),
        }}
      />
      <ArticleDetailContent
        article={article}
        resolved={resolved}
        sanitizedHtml={highlightCodeBlocks(html)}
        toc={toc}
      />
    </>
  );
}

export default function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<ArticleDetailSkeleton />}>
      {params.then(({ slug }) => (
        <ArticleDetailLoader slug={slug} />
      ))}
    </Suspense>
  );
}
