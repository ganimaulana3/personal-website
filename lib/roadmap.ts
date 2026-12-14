import type { Locale } from "@/lib/i18n";
import type { ArticleSummary } from "@/lib/articles";

// Halaman /roadmap adalah index/navigasi untuk seri artikel "roadmap belajar".
// Konten tetap dikelola sebagai artikel biasa — level ditentukan lewat tag.
//
// Konvensi tagging artikel roadmap:
//   - wajib ada tag "roadmap"
//   - tepat SATU tag level: "level-1" s/d "level-7"
// Urutan topik dalam level mengikuti sortOrder artikel (lalu publishedAt).

export const ROADMAP_TAG = "roadmap";

export interface RoadmapLevel {
  level: number;
  tag: string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
}

export const ROADMAP_LEVELS: readonly RoadmapLevel[] = [
  {
    level: 1,
    tag: "level-1",
    title: {
      id: "Fondasi Web & React",
      en: "Web & React Fundamentals",
      jp: "WebとReactの基礎",
    },
    description: {
      id: "HTML, CSS, JavaScript modern, dan dasar React — fondasi untuk semua level berikutnya.",
      en: "HTML, CSS, modern JavaScript, and React basics — the foundation for every level ahead.",
      jp: "HTML、CSS、モダンJavaScript、Reactの基礎 — 以降のすべてのレベルの土台。",
    },
  },
  {
    level: 2,
    tag: "level-2",
    title: {
      id: "Next.js App Router & SEO",
      en: "Next.js App Router & SEO",
      jp: "Next.js App RouterとSEO",
    },
    description: {
      id: "Routing, server vs client components, metadata, dan optimasi SEO.",
      en: "Routing, server vs client components, metadata, and SEO optimization.",
      jp: "ルーティング、Server/Client Components、メタデータ、SEO最適化。",
    },
  },
  {
    level: 3,
    tag: "level-3",
    title: {
      id: "Backend: API, Database & Auth",
      en: "Backend: API, Database & Auth",
      jp: "バックエンド：API・DB・認証",
    },
    description: {
      id: "API routes, Prisma + PostgreSQL, server actions, dan autentikasi.",
      en: "API routes, Prisma + PostgreSQL, server actions, and authentication.",
      jp: "APIルート、Prisma + PostgreSQL、Server Actions、認証。",
    },
  },
  {
    level: 4,
    tag: "level-4",
    title: {
      id: "i18n & CMS Admin",
      en: "i18n & CMS Admin",
      jp: "i18nとCMS管理画面",
    },
    description: {
      id: "Multi-bahasa dengan tabel translasi, dashboard admin, rich text editor, dan upload file.",
      en: "Multi-language via translation tables, admin dashboard, rich text editor, and file uploads.",
      jp: "翻訳テーブルによる多言語化、管理ダッシュボード、リッチテキストエディタ、ファイルアップロード。",
    },
  },
  {
    level: 5,
    tag: "level-5",
    title: {
      id: "Integrasi API Eksternal",
      en: "External API Integrations",
      jp: "外部API連携",
    },
    description: {
      id: "Gemini AI chat, OAuth TikTok, translate API, dan proteksi endpoint.",
      en: "Gemini AI chat, TikTok OAuth, translate API, and endpoint protection.",
      jp: "Gemini AIチャット、TikTok OAuth、翻訳API、エンドポイント保護。",
    },
  },
  {
    level: 6,
    tag: "level-6",
    title: {
      id: "Client-Side Tools & Web APIs",
      en: "Client-Side Tools & Web APIs",
      jp: "クライアントサイドツールとWeb APIs",
    },
    description: {
      id: "PDF tools, audio engine custom, dan pemrosesan file langsung di browser.",
      en: "PDF tools, custom audio engine, and in-browser file processing.",
      jp: "PDFツール、カスタムオーディオエンジン、ブラウザ内ファイル処理。",
    },
  },
  {
    level: 7,
    tag: "level-7",
    title: {
      id: "Produksi: Keamanan, Performa & Deployment",
      en: "Production: Security, Performance & Deployment",
      jp: "本番環境：セキュリティ・パフォーマンス・デプロイ",
    },
    description: {
      id: "Sanitasi input, caching, monitoring, dan deployment ke production.",
      en: "Input sanitization, caching, monitoring, and production deployment.",
      jp: "入力サニタイズ、キャッシュ、モニタリング、本番デプロイ。",
    },
  },
] as const;

// Resolve param route /roadmap/[level] — menerima "1".."7".
export function getRoadmapLevel(param: string): RoadmapLevel | null {
  const n = Number.parseInt(param, 10);
  if (!Number.isInteger(n)) return null;
  return ROADMAP_LEVELS.find((l) => l.level === n) ?? null;
}

// Tech stack yang dipakai project ini — ditampilkan sebagai chip di
// halaman /roadmap. Nama teknologi tidak diterjemahkan.
export const ROADMAP_STACK: readonly string[] = [
  "Next.js 16",
  "React 19",
  "TypeScript",
  "Tailwind CSS 4",
  "shadcn/ui",
  "Prisma",
  "PostgreSQL",
  "TipTap",
  "Gemini AI",
  "TikTok OAuth",
  "Vercel Blob",
  "Web Audio API",
  "pdf-lib",
  "SoundTouch",
] as const;

export interface RoadmapGroup {
  level: RoadmapLevel;
  topics: ArticleSummary[];
}

// Kelompokkan artikel roadmap per level. Artikel tanpa tag level yang
// valid tidak muncul; artikel dengan lebih dari satu tag level hanya
// masuk ke level pertama yang match (first match).
export function groupRoadmapArticles(
  articles: ArticleSummary[]
): RoadmapGroup[] {
  const roadmapArticles = articles.filter((a) =>
    a.tags.includes(ROADMAP_TAG)
  );

  const topicsByLevel = new Map<number, ArticleSummary[]>();
  for (const article of roadmapArticles) {
    const levelIndex = ROADMAP_LEVELS.findIndex((l) =>
      article.tags.includes(l.tag)
    );
    if (levelIndex === -1) continue;
    const level = ROADMAP_LEVELS[levelIndex].level;
    const list = topicsByLevel.get(level) ?? [];
    list.push(article);
    topicsByLevel.set(level, list);
  }

  return ROADMAP_LEVELS.map((level) => ({
    level,
    topics: (topicsByLevel.get(level.level) ?? []).sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
      return (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "");
    }),
  }));
}
