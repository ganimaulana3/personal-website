<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : modern-javascript-modules-async-array-methods
  Title      : JavaScript Modern: ES Modules, async/await, dan Array Methods
  Excerpt    : Tiga keterampilan JavaScript yang dipakai di hampir semua kode situs ini: sistem module import/export, async/await untuk data fetching, dan rantai array method untuk mengolah data.
  Category   : tutorial
  Tags       : roadmap, level-1, javascript, es-modules, async-await, array-methods, frontend
  Related    : flexbox-grid-responsive-design (artikel sebelumnya di Level 1)
  SEO title  : JavaScript Modern: ES Modules, async/await, dan Array Methods
  SEO desc   : Belajar ES modules, async/await, dan array methods lewat kode nyata: import dengan alias @/, Promise.all di server component, dan rantai filter-map-sort.
-->

Artikel sebelumnya membahas CSS. Sekarang kita masuk ke bahasa yang menggerakkan sisanya: JavaScript.

Kabar baiknya, kamu tidak perlu mempelajari JavaScript secara umum. Hampir semua yang dibutuhkan sudah ada di repo ini, jadi kita bedah tiga topik Level 1 lewat kode yang benar-benar dipakai: ES modules, async/await, dan array methods.

**Yang akan kamu pelajari:**

- Cara kerja `import`/`export` dan path alias `@/`
- Kapan `async`/`await` dipakai, dan kenapa `Promise.all` penting
- Pola array method yang dominan di codebase ini

## ES modules: setiap file adalah modul

Tidak ada satu pun file `.ts` atau `.tsx` di project ini yang berjalan sebagai "script biasa". Semuanya adalah **ES module**: file dengan `import` di atas dan `export` di bawah. Ada tiga hal yang perlu dipahami.

### 1. `import` dan `export` adalah kontrak antar file

```ts
import { prisma } from "@/lib/prisma";
import { normalizeArticleCategory, type ArticleStatus } from "@/lib/articles";

export async function getPublishedArticles(): Promise<ArticleSummary[]> { ... }
```

*Dari `lib/articles-server.ts`.*

- `import { x }` mengambil binding bernama, dan `export function` mengeksposnya.
- `export default` hanya boleh satu per file. Ini dipakai untuk komponen halaman dan komponen UI, misalnya `export default function Home()`.
- `import type` (atau `type` inline seperti di atas) menandai import yang hanya dipakai untuk tipe. Ia dihapus saat compile, jadi tidak menambah ukuran bundle sama sekali.

### 2. Alias `@/` menggantikan path relatif yang panjang

```jsonc
// tsconfig.json
"paths": { "@/*": ["./*"] }
```

Itu sebabnya kamu selalu melihat `import X from "@/components/..."` dan bukan `../../../components/...`. Alias ini berlaku di seluruh project, termasuk file di `app/` dan `components/`.

### 3. `import()` dinamis untuk code splitting

```tsx
const ResumeSheet = dynamic(() => import("@/components/home/ResumeSheet"), {
  ssr: false,
});
```

*Ada di `components/home/HomeContent.tsx`.*

Pemanggilan `import()` sebagai fungsi (bukan statement statis di atas file) memberi tahu bundler untuk memisahkan `ResumeSheet` ke chunk tersendiri. Chunk itu baru diunduh saat dibutuhkan. Sheet resume jarang dibuka, jadi tidak perlu masuk bundle awal.

Perhatikan juga `ssr: false`. Komponen ini butuh browser API, jadi tidak boleh dirender di server.

> **Catatan:** directive `"use client"` di baris pertama file menandai bahwa file itu (beserta importnya) berjalan di browser, bukan di server. Topik ini kita bahas di artikel Level 2.

## async/await: menunggu tanpa memblokir

JavaScript itu single-threaded. Ia tidak bisa "menunggu" database secara sinkron tanpa membekukan seluruh halaman. `async`/`await` memungkinkan kita menulis kode asynchronous yang terbaca seperti kode sinkron.

### Server component yang async

```tsx
async function HomeLoader() {
  const [profile, timelineItems, skills, projectCount, currentYear] =
    await Promise.all([
      getProfile(),
      getTimelineItems(),
      getSkills(),
      getPublishedProjectCount(),
      getCurrentYear(),
    ]);
  ...
}
```

*Dari `app/(main)/page.tsx`.*

Ada tiga pelajaran dalam satu cuplikan ini:

- `async function` boleh memakai `await`. Fungsi ini berjalan di server dan mengembalikan JSX setelah data tiba.
- `Promise.all([...])` menjalankan kelima query secara **paralel**, bukan berurutan. Kalau `await` ditulis satu per satu, waktu tunggunya adalah *jumlah* semua query. Dengan `Promise.all`, waktu tunggunya hanya sebesar query yang paling lambat.
- Hasilnya di-`await` sekali lalu dipakai bersama, jadi tidak ada fetch bertingkat yang tidak perlu.

Pola yang sama muncul di `lib/skills-server.ts`, tempat tiga query Prisma digabung dalam satu `Promise.all`.

### Server action: async function yang dipanggil dari klien

```ts
export async function saveProjectAction(
  payload: ProjectFormPayload
): Promise<SaveProjectResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Sesi Anda telah berakhir..." };
  }
  ...
}
```

*Dari `app/admin/(dashboard)/projects/actions.ts`.*

Perhatikan polanya: server action **mengembalikan object hasil**, bukan melempar error. Bentuk `{ ok: false, error }` membuat penanganan di form klien seragam. Cukup cek `result.ok`, lalu tampilkan `result.error` kalau gagal.

Di dalamnya, `await` menunggu pengecekan session dan query database. Dari sisi klien, pemanggilannya tetap sederhana: `await saveProjectAction(payload)`.

### `await` untuk API framework yang async

```ts
export async function getRequestLocale(): Promise<Locale> {
  const store = await cookies();   // cookies() adalah async API
  ...
}
```

*Dari `lib/i18n/server.ts`.*

Di Next.js modern, bahkan API framework seperti `cookies()` bersifat async. Semua `await` di artikel ini bermuara ke hal yang sama: I/O (database, filesystem, request) yang tidak bisa dijawab seketika.

## Array methods: rantai transformasi yang immutable

Hampir tidak ada `for` loop tradisional di codebase ini. Data diolah dengan **rantai method**, dan setiap method mengembalikan array baru tanpa mengubah array aslinya.

### Contoh kanonik: preview timeline

```ts
return (items ?? [])
  .filter((i) => i.type === type)      // buang yang bukan tipe ini
  .slice(0, limit)                      // ambil N pertama
  .map((item) => ({                     // ubah bentuk tiap item
    year: item.year,
    title: resolveTimelineText(item, locale, "title") ?? "",
    subtitle: resolveTimelineText(item, locale, "subtitle") ?? "",
  }));
```

*Dari `lib/timeline.ts`.*

Baca rantainya dari kiri ke kanan: `filter`, `slice`, lalu `map`. Urutan ini hampir selalu benar: saring dulu, batasi, baru ubah bentuknya. Kalau urutannya dibalik (`map` dulu baru `filter`), kamu memproses item yang ujung-ujungnya dibuang.

### Method lain yang sering muncul

| Method | Contoh di repo | Fungsi |
|---|---|---|
| `find` | `translations.find((t) => t.locale === locale)` | Mengambil item pertama yang cocok. Untuk lookup, bukan transformasi |
| `filter` + `findIndex` | dedup tags di `saveProjectAction` | `tags.filter((t, i) => tags.findIndex(...) === i)` membuang duplikat dengan membandingkan index pertama |
| `sort` | `[...items].sort(...)` di `lib/skills.ts` | Selalu salin dulu. `sort` memutasi array aslinya, sedangkan `[...items]` menjaga data sumber tetap utuh |
| `map` ke `new Map` | `new Map(categories.map((c) => [c.slug, c]))` di `lib/timeline.ts` | Mengubah array jadi lookup O(1), jadi kategori bisa dicari lewat slug tanpa `find` berulang |
| `flatMap` + `Set` | `new Set(groups.flatMap((g) => g.items.map((i) => i.id)))` di `lib/skills-server.ts` | Meratakan array bersarang lalu membuang duplikat. Satu baris menggantikan loop bersarang |
| `reduce` | `views.reduce((sum, v) => sum + v, 0)` di `lib/tiktok/client.ts` | Akumulasi, dipakai untuk menjumlahkan views pada statistik insights |

### Bonus: fallback bertingkat dengan `?.` dan `||`

```ts
const title =
  preferred?.title?.trim() ||
  idRow?.title?.trim() ||
  article.title ||
  enRow?.title?.trim() || "";
```

*Dari `resolveArticleLocale` di `lib/articles.ts`.*

Ini bukan array method, tapi pola yang sama-sama sering muncul. Optional chaining (`?.`) dan operator `||` membentuk rantai fallback: coba locale yang diminta, lalu `id`, lalu bawaan artikel, lalu `en`, dan terakhir string kosong.

Pola ini ada di mana-mana: resolusi locale, data opsional dari database, atau field yang mungkin kosong.

## Kesimpulan

Tiga topik ini sebenarnya satu cerita:

- **Modules** menentukan apa yang bisa diimpor dari mana.
- **async/await** menentukan kapan data tiba.
- **Array methods** menentukan bagaimana data itu dibentuk sebelum dirender.

**Selanjutnya:** di artikel berikutnya kita masuk ke React fundamentals, yaitu `useState`, `useEffect`, dan bagaimana ketiga keterampilan ini dipakai di dalam komponen.