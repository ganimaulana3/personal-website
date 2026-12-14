# Plan: Halaman Roadmap — `/roadmap`

> Status: **implemented** — halaman live di `/roadmap` (index +
> drill-down per level), menu aktif.
> Sisa: tulis artikel topik dengan tag `roadmap` + `level-N`;
> blok intro + tech stack (lihat "Pengembangan Berikutnya").

## Tujuan

Membuat halaman navigasi/pengelompokan khusus untuk seri artikel
"roadmap belajar" membangun personal website ini. Halaman ini **hanya
sebagai index** — seluruh konten tetap dikelola sebagai artikel biasa
di `/articles/[slug]` (sudah support gambar inline, TOC, i18n, SEO).

Keputusan yang sudah diambil:

- Granularitas konten: **1 artikel per topik** (~30+ artikel).
- Navigasi: **tampil aktif di menu utama** — entry `/roadmap` di
  `components/global/Menu.tsx` kategori Web Developer (setelah
  Artikel), icon `Map`, label i18n `menu.items.roadmap`.

## Konsep

Hierarki yang ditampilkan di halaman:

```
Roadmap (halaman)
└── Level 1 … Level 7          ← label statis dari lib/roadmap.ts
    └── Topik                  ← artikel, dikelompokkan via tag "level-N"
        └── /articles/[slug]   ← konten lengkap (gambar, TOC, i18n)
```

Level bersifat tetap (7 level, sama dengan `docs/roadmap.md`), jadi
definisi level di-hardcode di `lib/roadmap.ts` — tidak perlu model
Prisma baru. Yang dinamis hanya daftar topik, diambil dari artikel.

## Konvensi Tagging Artikel

Setiap artikel roadmap WAJIB punya 2 tag:

| Tag          | Fungsi                                        |
|--------------|-----------------------------------------------|
| `roadmap`    | Penanda artikel bagian seri roadmap           |
| `level-N`    | Level induk — `level-1` s/d `level-7`         |

Contoh: artikel "React Hooks" → tags `["roadmap", "level-1"]`.

**Ordering:** artikel diurutkan per level berdasarkan `sortOrder`
(lalu `publishedAt`). Disarankan `sortOrder` global yang increasing
per level, mis. topik level 1 = 10–19, level 2 = 20–29, dst — supaya
urutan topik dalam level konsisten dan mudah diatur dari admin.

Artikel tanpa tag `roadmap` tidak muncul di halaman ini. Artikel
dengan `level-N` yang tidak valid diabaikan.

## Struktur File

```
app/(main)/roadmap/page.tsx               # index: grid card per level
app/(main)/roadmap/[level]/page.tsx       # detail topik per level (/roadmap/1..7)
components/roadmap/
  RoadmapContent.tsx                      # index content (client, useI18n)
  LevelCard.tsx                           # card ringkas level → link detail
  LevelDetailContent.tsx                  # back link + LevelSection
  LevelSection.tsx                        # card level + daftar topik (detail page)
  TopicRow.tsx                            # baris topik: judul, reading time
components/global/Menu.tsx                # SUDAH DITAMBAH: entry /roadmap (icon Map)
docs/plan-roadmap-page.md                 # file ini
lib/roadmap.ts                            # ROADMAP_LEVELS + helper grouping
lib/i18n/{id,en,jp}.ts                    # SUDAH DITAMBAH: menu.items.roadmap;
                                         #   masih perlu string halaman roadmap
lib/seo.ts                                # tambah pageMetadata.roadmap
app/sitemap.ts                            # tambah entry /roadmap
```

Catatan: `RoadmapContent` bisa server component penuh (data sudah
di-fetch di page). Interaktivitas opsional: accordion per level —
bisa pakai `radix-ui` accordion yang sudah terinstall, atau render
semua level terbuka (lebih sederhana untuk SEO). Default: render
semua terbuka, tanpa JS.

## Pengembangan Berikutnya (disetujui, belum diimplementasi)

### Blok Tech Stack di `/roadmap` (done)

- **Pendahuluan digabung ke hero** — teks dokumentasi menjadi
  `roadmap.description` (bukan card terpisah). BUKAN tutorial/cara
  pakai — bergaya dokumentasi pengetahuan.
- **Tech Stack** — chip nama teknologi tepat di bawah hero.
  `ROADMAP_STACK: string[]` di `lib/roadmap.ts`; nama tech tidak
  diterjemahkan.
- Key i18n: hanya `roadmap.stackTitle` (introTitle/introText tidak
  jadi dipakai).

## Detail Implementasi

### `lib/roadmap.ts`

```ts
export interface RoadmapLevel {
  level: number;          // 1..7
  tag: string;            // "level-1" dst — harus match tag artikel
  title: Record<Locale, string>;  // label per locale
  description?: Record<Locale, string>;
}

export const ROADMAP_LEVELS: RoadmapLevel[] = [ ...7 level... ];

export function groupRoadmapArticles(
  articles: ArticleSummary[],
  locale: Locale
): { level: RoadmapLevel; topics: ArticleSummary[] }[]
```

`groupRoadmapArticles`:
1. Filter `article.tags.includes("roadmap")`.
2. Untuk tiap level di `ROADMAP_LEVELS` (urutan tetap):
   cari artikel yang tags-nya mengandung `level.tag`.
3. Sortir topik: `sortOrder` asc → `publishedAt` desc.
4. Level tanpa topik tetap dikembalikan (untuk state "segera hadir").

Level titles diambil dari `docs/roadmap.md` (Level 1 — Fondasi Web &
React, dst), diterjemahkan ke id/en/jp.

### `app/(main)/roadmap/page.tsx`

Mengikuti pola `articles/page.tsx`:

- `export const metadata = pageMetadata.roadmap` (dari `lib/seo.ts`).
- `Suspense` + skeleton fallback.
- Server component async: `getPublishedArticles()` →
  `groupRoadmapArticles(articles, locale)` → render.
- Locale diambil dari server i18n helper yang sudah dipakai halaman
  lain (cek `lib/i18n/server.ts` / pola di `articles/[slug]/page.tsx`).

### `components/roadmap/LevelSection.tsx`

Per level render:

- Header: nomor level (badge), judul (locale-aware), deskripsi singkat,
  jumlah topik.
- List topik: tiap baris = cover thumbnail kecil (opsional) + judul
  artikel (locale-resolved via `resolveArticleLocale`) + reading time +
  excerpt singkat.
- Link ke `/articles/{slug}`.
- Level kosong: tampilkan label "Segera hadir" / "Coming soon"
  (dari i18n), tanpa list.

### `lib/i18n` — string yang dibutuhkan

Key baru (namespace `roadmap` atau flat, ikuti konvensi file yang ada):

- `roadmap.title` — "Roadmap Belajar" / "Learning Roadmap" / ー
- `roadmap.description` — deskripsi singkat halaman
- `roadmap.level` — label "Level"
- `roadmap.topics` — "topik" / plural handling sederhana
- `roadmap.comingSoon` — "Segera hadir"
- `roadmap.browseArticles` — CTA opsional ke `/articles`
- `roadmap.allLevels` — label back link di halaman detail level
- `roadmap.description` — deskripsi hero, sekaligus pendahuluan
  bergaya dokumentasi
- (done) `roadmap.stackTitle` — judul section tech stack

### SEO

- `lib/seo.ts`: tambah `roadmap` ke `pageMetadata` — title, description,
  canonical `/roadmap`, OG default.
- `app/sitemap.ts`: tambah `{ url: "/roadmap" }` (static entry).
- Tidak perlu `generateStaticParams` — halaman ini satu URL statis
  dengan konten dinamis dari DB.

## Yang TIDAK dikerjakan (out of scope)

- Progress tracking / checkbox interaktif — butuh state + storage,
  tidak masuk scope halaman index.
- Perubahan schema Prisma / model baru.
- ~~Perubahan admin articles~~ — tagging & sortOrder memakai field
  existing (`tags`, `sortOrder`).
- ~~Link dari menu utama~~ — SUDAH dikerjakan: entry aktif di
  `Menu.tsx` + label `menu.items.roadmap` di 3 locale.
- Migrasi `docs/roadmap.md` menjadi artikel — konten artikel ditulis
  terpisah lewat admin.

## Checklist Implementasi

- [x] `lib/roadmap.ts` — level defs + grouping helper + unit-safe types
- [x] i18n strings di `id.ts`, `en.ts`, `jp.ts` (`roadmap.*`)
- [x] `lib/seo.ts` — `pageMetadata.roadmap`
- [x] `app/(main)/roadmap/page.tsx` — route + Suspense + data fetch
- [x] `components/roadmap/LevelSection.tsx` + `TopicRow.tsx` +
      `RoadmapContent.tsx`
- [x] `app/sitemap.ts` — entry `/roadmap`
- [x] Verifikasi: `tsc --noEmit`, `eslint`, `next build` — semua lolos,
      route `/roadmap` tergenerate
- [ ] Manual test: buat 1-2 artikel dummy ber-tag `roadmap` +
      `level-1`, cek halaman render & link bekerja
- [x] Blok intro + tech stack di `/roadmap` (lihat section
      "Pengembangan Berikutnya") — tanpa bagian "cara pakai",
      bergaya dokumentasi pengetahuan

## Risiko & Catatan

- **Menu link live sebelum page ada** — entry `/roadmap` di `Menu.tsx`
  sudah aktif; route `app/(main)/roadmap/page.tsx` harus segera
  diimplementasi agar tidak 404.
- **Tag typo** → artikel tidak muncul. Mitigasi: dokumentasikan
  konvensi di `docs/roadmap.md` atau komentar di `lib/roadmap.ts`.
- **Duplikasi tag level** (`level-1` + `level-2` di satu artikel) →
  artikel muncul di dua level. grouping helper mengambil tag level
  pertama yang match, atau bisa di-render di semua yang match —
  putuskan saat implementasi (rekomendasi: first match saja).
- **Caching:** `getPublishedArticles` pakai `"use cache"` +
  `cacheTag("articles")` — publish/unpublish artikel otomatis
  ter-invalidate oleh revalidate yang sudah ada di admin actions.
- **Konten belum ada:** saat halaman live tapi belum ada artikel
  roadmap, semua level tampil "coming soon" — tetap layak publish.
