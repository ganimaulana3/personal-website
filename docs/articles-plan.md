# Plan: Blog / Artikel — `/articles`

> Status: **draft — menunggu approval**
> Tujuan: memperkuat sinyal konten orisinal untuk AdSense + menambah surface SEO
> (tool, proyek, aset). Mengikuti konvensi `Project`/`Asset`: slug publik,
> tabel `*Translation` per locale (`id` | `en` | `jp`), CRUD via `/admin`.

## Tujuan

- Menambah halaman konten substantif di luar portofolio (thin content).
- Funnel traffic ke `/tools/slowed-reverb` dan detail proyek.
- Menyediakan JSON-LD `BlogPosting` + `BreadcrumbList` untuk rich result.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript (existing)
- Prisma + PostgreSQL (existing, `generated/prisma`)
- i18n — `lib/i18n/{id,en,jp}.ts`
- SEO — `lib/seo.ts`, `app/sitemap.ts`, `app/robots.ts`
- Admin — pola `app/admin/(dashboard)/projects/*` sebagai referensi
- Konten artikel: HTML dari rich text editor (TipTap — perlu install) atau
  markdown statis per-translation. **Keputusan TBD saat implementasi** —
  rekomendasi awal: HTML + sanitasi saat render (allowlist tag).

## Struktur File (rencana)

```
prisma/schema.prisma                              # + model Article, ArticleTranslation
app/(main)/articles/page.tsx                      # list + metadata + Suspense
app/(main)/articles/[slug]/page.tsx               # detail + JSON-LD BlogPosting
components/articles/
  ArticlesContent.tsx                             # list (client, filter kategori)
  ArticleCard.tsx
  ArticleDetailContent.tsx                        # render HTML + TOC opsional
app/admin/(dashboard)/articles/page.tsx           # list admin
app/admin/(dashboard)/articles/new/page.tsx
app/admin/(dashboard)/articles/[id]/page.tsx
components/admin/articles/
  ArticlesManager.tsx / ArticleList.tsx / ArticleEditor.tsx
lib/articles-server.ts                            # query published articles
lib/articles.ts                                   # types + helpers
app/sitemap.ts                                    # + dynamic article slugs
app/(main)/layout.tsx                             # tidak berubah (nav via Menu)
```

## Schema Database

```prisma
model Article {
  id           String   @id @default(cuid())
  slug         String   @unique
  title        String                     // fallback/default locale
  excerpt      String?                    // card + meta description fallback
  coverImage   String?
  category     String?                    // "tutorial" | "case-study" | "news"
  tags         String[]                   // search/filter client-side
  status       String   @default("draft") // "draft" | "published"
  isFeatured   Boolean  @default(false)
  publishedAt  DateTime?
  readingTime  Int?                       // menit — dihitung dari content
  relatedTool  String?                    // slug tool, mis. "slowed-reverb"
  relatedProjectSlug String?              // opsional: tautan balik ke proyek
  sortOrder    Int      @default(0)
  translations ArticleTranslation[]
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  @@index([status, publishedAt])
  @@index([category])
}

model ArticleTranslation {
  id          String  @id @default(cuid())
  articleId   String
  locale      String  // "id" | "en" | "jp"
  title       String?
  excerpt     String?
  content     String? // HTML (disanitasi saat render)
  seoTitle    String?
  seoDesc     String?
  article     Article @relation(fields: [articleId], references: [id], onDelete: Cascade)

  @@unique([articleId, locale])
}
```

Catatan desain:

- `content` disimpan **per-translation** — satu row artikel melayani 3 bahasa
  tanpa duplikasi, sama seperti `ProjectTranslation`.
- `relatedTool`/`relatedProjectSlug` longgar (string) — tidak FK, supaya tidak
  hard-coupling; render sebagai CTA card di bawah artikel bila target ada.
- `status` + `publishedAt` menggantikan `isPublished` — artikel butuh draft
  dan scheduling sederhana.

## Halaman Publik

### `/articles` (list)

- Header + grid card: cover, kategori badge, judul, excerpt, reading time,
  tanggal publish.
- Filter kategori client-side (reuse pola filter di halaman lain).
- Empty state bila belum ada artikel published.
- Metadata: `pageMetadata.articles` baru di `lib/seo.ts`.

### `/articles/[slug]` (detail)

- `generateStaticParams`/`generateMetadata` dari slug published (pola
  `/projects/[slug]`).
- Render `ArticleTranslation.content` sesuai locale request (`getRequestLocale`),
  fallback locale `id` → `en`.
- CTA block: `relatedTool` → link ke `/tools/<slug>`, `relatedProjectSlug`
  → `/projects/<slug>`.
- JSON-LD `BlogPosting` + `BreadcrumbList` via `<script type="application/ld+json">`.
- Tombol share/copy link opsional.

### SEO & discoverability

- `app/sitemap.ts`: tambah `/articles` statis + dynamic entries per slug
  (`changeFrequency: "monthly"`, priority 0.7).
- `lib/seo.ts`: `pageMetadata.articles` + `createPageMetadata` untuk detail
  (title/excerpt dari translation).
- Navbar/Menu: tambah entry "Articles" bila menu mendukung; atau cukup
  footer/home card — keputusan UX saat implementasi.

## Admin (`/admin/articles`)

Mengikuti pola `projects`:

- `ArticlesManager` — list, toggle publish, delete.
- `ArticleEditor` — form utama: slug (auto-slugify dari title), title,
  excerpt, cover (upload via `useImageUpload`), category select, tags,
  relatedTool, relatedProjectSlug, status, isFeatured, sortOrder.
- `TranslationsSection` — per locale: title, excerpt, content (rich text),
  seoTitle, seoDesc.
- Server actions di `actions.ts` mengikuti pola `projects/actions.ts`
  (validasi + revalidate path `/articles`).

## Render Konten HTML

- Sanitasi server-side dengan allowlist tag (`p, h2-h4, ul, ol, li, a, img,
  blockquote, code, pre, strong, em, table`) — library: `isomorphic-dompurify`
  atau `sanitize-html` (pilih yang kompatibel Next.js 16 / server components).
- Gambar di dalam konten: upload via endpoint admin yang sudah ada
  (`/api/admin/upload`) → simpan URL di HTML.
- Gaya tipografi artikel: tambah class komponen (`.article-content`) dengan
  `@tailwindcss/typography` atau CSS manual — cek dependency yang ada dulu.

## Konten Awal (target 3–5 artikel untuk AdSense)

1. **Panduan slowed + reverb** — funnel ke `/tools/slowed-reverb`
   (parameter, preset, tips genre). `relatedTool: "slowed-reverb"`.
2. **Case study: [proyek unggulan]** — narasi proses, bukan copy halaman
   proyek. `relatedProjectSlug` ke proyek terkait.
3. **Cara setup Web Audio / pitch shift di browser** — niche teknis,
   cocok untuk audiens developer.
4. **Tips mixing untuk konten TikTok/Reels** — nyambung dengan `/insights`
   dan aset gratis di `/assets`.
5. Opsional: **changelog/updates website** — kategori `news`, ringan.

## Checklist Implementasi

- [ ] Schema Prisma + `prisma migrate dev` + generate client
- [ ] `lib/articles-server.ts` + `lib/articles.ts`
- [ ] Halaman `/articles` + `/articles/[slug]` + JSON-LD
- [ ] `pageMetadata.articles` + sitemap entries
- [ ] Admin CRUD lengkap (list/new/edit/delete/publish)
- [ ] Sanitasi HTML + styling `article-content`
- [ ] i18n: entry nav/menu + dict keys yang dibutuhkan
- [ ] Seed/migrasi artikel pertama (manual via admin)
- [ ] Verifikasi: `npm run build`, cek `/articles`, `/articles/[slug]`,
      sitemap.xml, JSON-LD valid (Rich Results Test)

## Di Luar Scope (v1)

- Komentar artikel
- Newsletter / subscription
- RSS feed (bisa ditambah kemudian — murah)
- Search artikel full-text (filter kategori cukup untuk awal)
- Multi-author
