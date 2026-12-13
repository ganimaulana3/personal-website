<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : sanitize-article-html-toc
  Title      : Merender HTML Artikel dengan Aman di Next.js — Sanitize, Lalu Bangun TOC
  Excerpt    : Bagaimana konten artikel yang ditulis di TipTap (atau di-paste sebagai markdown) berubah dari HTML mentah di database menjadi halaman yang tersanitasi dan siap anchor — allowlist, cek scheme, link eksternal otomatis diperkuat, dan table of contents yang digenerate dalam pass yang sama.
  Category   : case-study
  Tags       : nextjs, sanitize-html, xss, tiptap, security, architecture
  Related    : none (infrastruktur blog, tidak ada related tool)
  SEO title  : Sanitasi HTML Artikel dan Generate TOC di Next.js
  SEO desc   : Studi kasus merender HTML artikel rich-text dengan aman di Next.js: allowlist sanitize-html, filter scheme, penguatan link eksternal, dan generate TOC dalam satu pass.
-->

Konten artikel di situs ini disimpan sebagai HTML mentah di Postgres — ditulis di editor rich-text TipTap atau di-paste sebagai markdown lalu dikonversi dengan `marked`. Di halaman artikel, HTML itu langsung masuk ke `dangerouslySetInnerHTML`. Nama itu sendiri adalah label peringatan, jadi sebelum HTML apa pun menyentuh DOM ia melewati satu fungsi: `sanitizeArticleHtml` di `lib/article-sanitize.ts`. Artikel ini membahas apa yang dilakukan fungsi tersebut, dan mengapa table of contents dibangun dalam *pass yang sama*.

## Masalahnya: HTML Tersimpan Tetap HTML yang Tidak Tepercaya

"Tapi saya yang menulis artikelnya" itu benar — dan tidak relevan. Defense in depth tidak peduli siapa penulisnya:

- **Editor bukan satu-satunya penulis.** Konten bisa di-seed, diimpor, atau di-paste dari tempat lain.
- **Konversi markdown juga markup.** Output `marked` adalah HTML yang digenerate dari teks — `<script>` atau link `javascript:` yang di-paste tetap selamat dari konversi.
- **`dangerouslySetInnerHTML` melewati React sepenuhnya.** Tidak ada escaping, tidak ada proteksi virtual DOM. String apa pun yang Anda serahkan diparse sebagai HTML, script dan semuanya.
- **Satu baris buruk meracuni semua pengunjung.** Stored XSS tidak mengenai penulis — ia mengenai semua orang yang membaca artikel.

Solusinya membosankan dan benar: sanitize di jalur *keluar*, saat render, bukan di jalur masuk. Database menyimpan konten asli; setiap request mendapat versi bersih yang baru.

## Lapisan 1: Allowlist, Bukan Blocklist

`sanitize-html` dikonfigurasi dengan `allowedTags` — daftar eksplisit 24 tag yang benar-benar dipakai format artikel:

```ts
const ALLOWED_TAGS = [
  "p", "h2", "h3", "h4", "ul", "ol", "li",
  "a", "img", "blockquote", "code", "pre",
  "strong", "em", "br", "hr",
  "table", "thead", "tbody", "tr", "th", "td",
];
```

Semua yang lain — `script`, `iframe`, `form`, `style`, atribut event-handler, `onerror` di gambar — dibuang. Kata kuncinya adalah *allowlist*: blocklist harus diperbarui setiap kali seseorang menemukan tag jahat baru; allowlist hanya perlu diperbarui saat Anda menambah fitur yang sah.

Atribut di-allowlist per-tag, yang lebih ketat daripada daftar global:

```ts
allowedAttributes: {
  a:    ["href", "target", "rel"],
  img:  ["src", "alt", "width", "height"],
  code: ["class"],   // syntax highlighting tetap selamat
  pre:  ["class"],
  h2:   ["id"], h3: ["id"], h4: ["id"],
}
```

Perhatikan apa yang *tidak ada*: `img` tidak mendapat `onerror`, `style`, atau trik `srcset`; heading mendapat `id` (dibutuhkan untuk anchor) tapi tidak ada lainnya. `class` selamat di `code`/`pre` agar blok kode ber-highlight tetap berwarna.

## Lapisan 2: URL Scheme adalah Vektor XSS yang Sebenarnya

Allowlist tag tidak menghentikan `<a href="javascript:alert(1)">` klasik — `onerror` memang hilang bersama atributnya, tapi href `javascript:` tetap bisa jalan. Itu yang ditangani `allowedSchemes`:

```ts
allowedSchemes: ["http", "https", "mailto"]
```

URL apa pun yang tidak diawali scheme tersebut dibuang — `javascript:`, `data:`, `vbscript:` semuanya dinetralkan di level atribut. Untuk situs konten ini hampir cukup; gambar `data:` adalah satu-satunya korban, dan tidak ada yang butuh gambar base64 inline di artikel.

## Lapisan 3: `transformTags` Memperkuat Link dalam Pass yang Sama

Link eksternal mendapat dua proteksi tanpa usaha penulis:

```ts
transformTags: {
  a: (tagName, attribs) => {
    const isExternal = /^https?:\/\//i.test(attribs.href ?? "");
    return {
      tagName,
      attribs: {
        ...attribs,
        ...(isExternal
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {}),
      },
    };
  },
}
```

Sekali dayung, dua burung:

- **Keamanan:** `rel="noopener noreferrer"` memutus `window.opener` — situs yang ditautkan tidak bisa menavigasi *tab Anda* ke kloning phishing.
- **UX:** `target="_blank"` membuat pembaca tetap di artikel alih-alih hilang ke situs eksternal.

Pemeriksaannya regex sederhana pada href — link internal (`/tools/slowed-reverb`, `#anchor`) tidak disentuh. Melakukannya sebagai *transform* alih-alih post-processing berarti ia terjadi di dalam parse milik sanitizer sendiri, jadi tidak ada pass kedua atas HTML dan tidak ada kemungkinan transform itu sendiri dibypass.

## Lapisan 4: TOC Dibangun dari HTML yang Sudah Disanitasi

Di sinilah bagian yang gampang salah secara halus. Table of contents butuh ID heading untuk anchor — tapi ID itu harus cocok dengan apa yang *benar-benar dirender*. Kalau TOC digenerate dari konten mentah lalu disanitasi setelahnya, ID-nya bisa melenceng. Jadi pass TOC berjalan **setelah** sanitasi, pada string bersih:

```ts
const withHeadingIds = clean.replace(
  /<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi,
  (_match, tag, attrs, inner) => { /* ... */ }
);
```

Untuk setiap `<h2>`/`<h3>` ia:

1. **Mengekstrak teks** via `stripTags` — entri TOC adalah teks polos, bukan HTML.
2. **Menghormati `id` yang sudah ada** kalau penulis menetapkannya, kalau tidak **men-slug-kan teks heading**.
3. **Mendeduplikasi** dengan `Map` — "## Setup" kedua menjadi `setup-2`, ketiga `setup-3`. ID duplikat adalah HTML invalid dan merusak anchor.
4. **Mendorong `{ id, text, level }`** ke array TOC *dan* menulis ulang tag dengan `id` final.

Karena penulisan ulang dan push TOC terjadi di callback yang sama, daftar anchor dan heading yang dirender **tidak mungkin tidak sepakat**. Itulah inti melakukan semuanya dalam satu pass.

## Slugifier Layak Dilihat Lebih Dekat

`slugifyHeading` adalah dua belas baris yang menangani kasus-kasus tidak glamor:

```ts
text.toLowerCase()
  .normalize("NFKD")                    // dekomposisi aksen: é → e + ́
  .replace(/[\u0300-\u036f]/g, "")      // buang combining marks
  .replace(/[^a-z0-9\s-]/g, "")         // sisakan huruf, angka, spasi, strip
  .trim()
  .replace(/[\s_]+/g, "-")              // spasi/underscore → strip
  .replace(/-+/g, "-")                  // rapatkan strip berulang
  .replace(/^-+|-+$/g, "");             // pangkas strip di tepi
```

Strip `NFKD` + combining mark adalah yang membuatnya bekerja untuk Bahasa Indonesia dan bahasa Latin lain — "Konfigurasi & Penggunaan" menjadi `konfigurasi-penggunaan`, bukan `konfigurasi--penggunaan`. Tanpa normalisasi Anda mendapat URL-encoded mess atau ID kosong pada heading beraksen.

## Apa yang Dilakukan Halaman dengan Hasilnya

Kembali ke `app/(main)/articles/[slug]/page.tsx`:

```ts
const { html, toc } = sanitizeArticleHtml(resolved.content);
```

- **`html`** masuk ke `<ArticleDetailContent>` dan mendarat di `dangerouslySetInnerHTML` — aman sekarang, karena hanya tag/atribut/scheme allowlist yang selamat.
- **`toc`** dirender sebagai kartu `<nav>` *di atas* artikel — tapi hanya jika `toc.length >= 2`, jadi stub dua-heading tidak mendapat kotak TOC yang tidak perlu.
- Entri H3 mendapat indentasi `pl-4`, memberi daftar hierarki visual yang cocok dengan dokumen.

Halaman yang sama juga mengeluarkan JSON-LD `BlogPosting` dan `BreadcrumbList` — konten tersanitasi ikut memberi makan metadata SEO, jadi HTML bersih penting melampaui keamanan.

## Trade-off yang Jujur

- **Pass TOC adalah regex, bukan parser.** Ia bekerja karena input *baru saja* disanitasi ke himpunan tag yang dikenal — `<h2>` tidak bisa bersembunyi di dalam `<script>` lagi. Kalau Anda memakai ulang fungsi ini pada HTML arbitrer, parse dengan benar saja.
- **`h4` mendapat atribut `id` tapi tidak masuk TOC** — disengaja: empat level heading sudah cukup dalam sehingga H4 adalah detail implementasi, bukan navigasi.
- **`img` tidak boleh punya atribut `loading`** — gambar di dalam artikel tidak bisa lazy-load via atribut. Untuk segelintir gambar cover/inline ini belum jadi masalah; perbaikan ke depan bisa mengizinkan `loading="lazy"`.
- **Sanitasi berjalan per-request.** Untuk blog dengan trafik modest ini fine; situs high-traffic akan meng-cache hasilnya per versi artikel.

## Penutup

Pola di sini layak dicuri untuk HTML buatan user atau impor apa pun: **sanitize di batas, derive semua yang lain dari versi bersih.** Allowlist menentukan apa yang boleh, cek scheme menentukan apa yang bisa ditautkan, transform memperkuat apa yang tersisa — dan TOC digenerate dari string tersanitasi yang sama yang ia anotasi, jadi navigasi dan konten secara struktural mustahil tidak sepakat. Satu fungsi, satu pass, tanpa kepercayaan.
