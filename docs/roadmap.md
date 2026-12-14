# Roadmap Belajar — Personal Website

Project ini dibangun dengan Next.js 16 + React 19 + Prisma/PostgreSQL.
Kompleksitasnya setara aplikasi full-stack: public site + admin CMS +
fitur interaktif + integrasi API eksternal — bukan sekadar landing page.

Total: **7 level**, urut dari fondasi ke advanced.
Level 1–4 adalah fondasi wajib. Level 5–6 bisa dipelajari per topik.
Level 7 terakhir, setelah semua fitur jalan.

---

## Level 1 — Fondasi Web & React

**Target:** paham dasar rendering UI dan styling.

### Topik

- HTML/CSS lanjutan: flexbox, grid, responsive design
- JavaScript modern: ES modules, async/await, array methods
- React fundamentals: components, props, state, hooks
  (`useState`, `useEffect`, `useMemo`, `useCallback`)
- TypeScript basics: types, interfaces, generics
- Tailwind CSS 4 + shadcn/ui + Radix primitives
- Animasi: framer-motion, lenis smooth scroll, embla carousel

### Baca di repo

- `app/(main)/page.tsx` — komposisi halaman home
- `components/` — pola reusable components (`SkillsCard`, `TimelineCard`, dll)
- `components.json` — konfigurasi shadcn
- `lib/utils.ts` — helper `cn()` untuk class merging

### Latihan

Buat landing page statis dengan Tailwind + 1 komponen interaktif
(counter atau toggle theme).

---

## Level 2 — Next.js App Router & SEO

**Target:** paham routing, server vs client components, metadata.

### Topik

- App Router: route groups `(main)` / `(dashboard)`, dynamic routes
  `[slug]` / `[id]`, layouts bersarang
- Server Components vs Client Components (`"use client"`)
- Data fetching di server: query Prisma langsung tanpa API route
- `generateMetadata`, `generateStaticParams`
- OpenGraph images dinamis (`opengraph-image.tsx`)
- `robots.ts`, `sitemap.ts`, canonical URL

### Baca di repo

- `app/layout.tsx`, `app/(main)/layout.tsx`, `app/admin/layout.tsx`
- `app/(main)/projects/[slug]/page.tsx` + `opengraph-image.tsx`
- `app/(main)/articles/[slug]/page.tsx`
- `app/(main)/roadmap/page.tsx` + `app/(main)/roadmap/[level]/page.tsx` —
  dynamic route dari data statis `lib/roadmap.ts`
- `app/robots.ts`, `app/sitemap.ts`, `lib/seo.ts`

### Latihan

Buat halaman detail dinamis dari data dummy + OG image kustom.

---

## Level 3 — Backend: API, Database & Auth

**Target:** paham layer server-side dan persistensi data.

### Topik

- API Routes (`app/api/**/route.ts`): GET/POST, request/response handling
- Prisma 7 + PostgreSQL: schema, relasi, indexes, migrasi
- Server Actions (`actions.ts`) untuk mutasi data dari admin UI
- Autentikasi: JWT (`jose`), session management, password hashing
- Authorization pattern: DAL (Data Access Layer) + guard
- File upload ke Vercel Blob

### Baca di repo

- `prisma/schema.prisma` — 30 model, pelajari relasi satu per satu
- `lib/prisma.ts`, `lib/auth/password.ts`, `lib/auth/dal.ts`,
  `lib/session.ts`
- `app/admin/auth/actions.ts` + `app/admin/auth/page.tsx` — login flow
- `app/api/admin/upload/route.ts` — upload endpoint
- Contoh server actions: `app/admin/(dashboard)/projects/actions.ts`

### Latihan

CRUD sederhana end-to-end: form → server action → DB → revalidate.

---

## Level 4 — i18n & CMS Admin

**Target:** paham pola konten multi-bahasa dan dashboard admin.

### Topik

- Pola tabel translasi: `Profile` + `ProfileTranslation`,
  `Project` + `ProjectTranslation`, dst. (hampir semua model punya)
- Model kategori bertingkat: `TimelineCategory`, `SkillCategory`,
  `SkillGroup`, `ProjectFeatureCategory` — relasi parent–child +
  translation terpisah
- Locale resolution & fallback: `lib/i18n/index.ts`, `server.ts`
- Admin dashboard: sidebar navigation, layout terproteksi
- Form editor CRUD: create/edit/delete + validasi
- Rich text editor: TipTap (`RichTextEditor.tsx`)
- Drag & drop: `@dnd-kit` (sortable), `react-dropzone` (file)
- Sanitasi HTML sebelum render (`lib/article-sanitize.ts`)
- Image/file management via Vercel Blob

### Baca di repo

- `app/admin/(dashboard)/**` — 8 modul CRUD:
  articles, projects, skills, timeline, links, assets, profile, account
  (ada stub `messages` untuk ChatSubmission)
- `components/admin/articles/ArticleEditor.tsx` — editor terlengkap
- `components/admin/articles/ArticlesList.tsx` — pola client-side
  search + multi-filter (query, status, kategori, grup roadmap)
- `components/admin/articles/ArticleListActions.tsx` — pola tombol
  server action: pending state + `router.refresh()` setelah mutasi
- `components/admin/app-sidebar.tsx` — navigasi admin
- `lib/i18n/id.ts`, `lib/i18n/en.ts`, `lib/i18n/jp.ts` — dictionary
- `lib/roadmap.ts` + `app/(main)/roadmap/**` + `components/roadmap/**` —
  fitur roadmap publik: grouping artikel via tags (`roadmap`, `level-N`),
  badge level di admin articles, dynamic route per level

### Latihan

Tambahkan field baru di satu model (mis. `Project.role`) + form adminnya
+ tampilkan di public page.

---

## Level 5 — Integrasi API Eksternal

**Target:** paham integrasi API pihak ketiga dan auth flow.

### Topik

- AI integration: Google Gemini (`@google/genai`)
  - Prompt engineering, system instructions, context injection
  - Response handling & error cases
- Chat draft state machine: session-based multi-step flow
  (nama → kontak → pesan → konfirmasi → simpan permanen)
- OAuth flow: TikTok auth → callback → token → sync data
- TikTok creator insights: `app/(main)/insights/page.tsx` +
  `components/insights/InsightsContent.tsx` (saat ini di-disable
  via `notFound()` — bisa dijadikan latihan mengaktifkan fitur)
- Translate API route (`app/api/translate/route.ts`)
- Rate limiting / abuse guard untuk endpoint publik

### Baca di repo

- `lib/chat/gemini.ts` — client Gemini
- `lib/chat/prompt.ts`, `lib/chat/context.ts`,
  `lib/chat/extra-context.ts` — susunan prompt
- `lib/chat/draft.ts`, `lib/chat/guard.ts` — state machine & proteksi
- `app/api/chat/route.ts`, `app/api/chat/draft/route.ts`
- `app/(main)/chat/page.tsx` — UI chatbot
- `app/api/tiktok/auth/route.ts`, `callback/route.ts`, `sync/route.ts`
- `lib/tiktok/client.ts`, `lib/tiktok/types.ts`
- `prisma/schema.prisma` → model `ChatDraft` & `ChatSubmission`

### Latihan

Buat endpoint API yang memanggil REST API publik (mis. JSONPlaceholder)
dengan error handling + loading state di UI.

---

## Level 6 — Client-Side Tools & Web APIs

**Target:** paham processing file/media langsung di browser.

### Topik

- PDF processing: merge & compress (`pdf-lib`, `pdfjs-dist`)
- Audio processing:
  - Slowed + reverb (`soundtouchjs` — time-stretch & pitch-shift)
  - **8D audio engine custom** — Web Audio API: graph nodes,
    impulse response (convolver), spatial panning, WAV encoder
- File handling: `File`/`Blob`/`ArrayBuffer`, drag & drop
- Web Workers / performa untuk processing berat (jika ada)
- Fitur tools registry: `app/api/tools/features/route.ts`

### Baca di repo

- `lib/pdf/merge.ts`, `lib/pdf/compress.ts`
- `lib/audio/` — engine lengkap:
  - `engine.ts`, `graph.ts`, `spatial.ts`, `spatial-graph.ts`
  - `impulse.ts` (reverb), `pitch.ts` (SoundTouch wrapper)
  - `presets.ts`, `preview.ts`, `render.ts`, `wav.ts`
- `app/(main)/tools/` — 4 halaman tool:
  `pdf-merge`, `pdf-compress`, `slowed-reverb`, `8d-audio`
- `docs/plan-8d-audio.md`, `docs/plan-pdf-*.md` — dokumen desain tools

### Latihan

Buat mini-tool client-side baru, misalnya image resizer pakai Canvas API
atau text-to-speech pakai Web Speech API.

---

## Level 7 — Produksi: Keamanan, Performa & Deployment

**Target:** paham concern level production sebelum go-live.

### Topik

- Security:
  - Input sanitization (`sanitize-html`) — cegah XSS dari rich text
  - Auth guards di server (bukan cuma hide UI)
  - Environment variables & secrets management
  - Rate limiting & abuse prevention untuk endpoint publik
- Performance:
  - Caching & `revalidate` strategy
  - Lazy loading, dynamic imports, bundle optimization
  - Image optimization
- SEO lanjutan: structured data, canonical, OG images dinamis
- Monitoring: Vercel Analytics, Speed Insights
- Deployment: `next build`, Prisma migrate production, env management,
  domain & SSL

### Baca di repo

- `lib/article-sanitize.ts` — kenapa sanitize-html penting
- `lib/auth/dal.ts`, `lib/chat/guard.ts` — pola proteksi
- `lib/og-image.tsx`, `lib/project-video.ts`
- `next.config.ts`, `prisma.config.ts`, `proxy.ts`
- `hooks/` — custom hooks yang dipakai lintas halaman

### Latihan

Audit keamanan project ini: cari potensi celah (XSS, auth bypass,
exposed env), dokumentasikan temuannya, lalu perbaiki satu per satu.

---

## Ringkasan

| Level | Topik | Kompleksitas | Wajib? |
|---|---|---|---|
| 1 | Fondasi Web & React | ★★ | Ya |
| 2 | Next.js App Router & SEO | ★★ | Ya |
| 3 | Backend, Database & Auth | ★★★ | Ya |
| 4 | i18n & CMS Admin | ★★★★ | Ya |
| 5 | Integrasi API Eksternal | ★★★★ | Pilih subset |
| 6 | Client-Side Tools & Web APIs | ★★★★★ | Pilih subset |
| 7 | Produksi & Deployment | ★★★ | Terakhir |

**Catatan prioritas:**
- Level 5–6 tidak harus dikuasai semuanya — pilih salah satu jalur dulu
  (AI/chat atau media tools), sisanya menyusul.
- Level 6 adalah bagian tersulit: `lib/audio/*` pada dasarnya DSP
  processing di browser — setara mini project tersendiri.
- Level 7 sebaiknya dikerjakan setelah semua fitur jalan, supaya audit
  dilakukan pada sistem yang utuh.
