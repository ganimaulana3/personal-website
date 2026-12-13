# Plan: PDF Compress Tool — `/tools/pdf-compress`

> Status: **draft — menunggu approval**

## Tujuan

Menambahkan tool "kompres PDF" ke personal website. User upload 1 file
PDF → atur level kompresi → download hasil yang lebih kecil.

100% client-side — file tidak pernah diunggah ke server. Mengikuti pola
`/tools/pdf-merge` dan tool audio lainnya. Tool ini **bukan audio**:
murni render + re-encode PDF di browser.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- **`pdfjs-dist`** (dependency baru) — parse & render tiap halaman PDF
  ke canvas (`page.render()`)
- **`pdf-lib`** (sudah terinstall) — rebuild PDF baru dari gambar hasil
  render (`embedJpg`/`embedPng` → `addPage` → `save`)
- `react-dropzone` — upload (sudah terinstall, reuse pola `PdfDropzone`)
- shadcn/ui — `Button`, `Badge`, `Slider`, `Progress`
- i18n — `lib/i18n/{id,en,jp}.ts` (bahasa utama: Indonesia)
- `lib/seo.ts` + `app/sitemap.ts` + `components/global/Menu.tsx`

## Keputusan Teknis

### Strategi kompresi = render-ulang ke raster (bukan stream recompress)

- `pdfjs-dist` me-render tiap halaman ke `<canvas>` pada DPI target
  → `canvas.convertToBlob`/`toBlob` sebagai **JPEG** (quality slider)
  atau **PNG** (mode lossless, untuk dokumen teks tajam).
- Gambar per-halaman di-embed ke `PDFDocument` baru via pdf-lib
  (`embedJpg` → `page.drawImage` fit ke media box asli) → `save()`.
- **Konsekuensi yang harus dikomunikasikan di FAQ**: output adalah
  PDF berbasis gambar — teks tidak bisa di-select/search, dan PDF
  yang sudah kecil & berbasis teks bisa justru **membesar**. Tool
  ini optimal untuk PDF scan/foto.

### Kenapa bukan alternatif lain

- `pdf-lib` saja: tidak bisa recompress stream/gambar yang sudah
  ada — hanya rebuild struktur. Tidak cukup untuk "compress".
- Ghostscript/mupdf WASM: kompresi lebih baik tapi bundle ratusan MB
  dan lisensi Ghostscript (AGPL) bermasalah untuk situs komersial.
- `pdfjs-dist` + `pdf-lib` = ~400KB gz total, pure JS/WASM ringan,
  lisensi Apache-2.0 — aman untuk AdSense & self-host.

### Parameter kompresi (user-facing)

| Parameter | Opsi | Default |
|---|---|---|
| Quality preset | `Ekstrem` / `Seimbang` / `Hampir asli` | Seimbang |
| JPEG quality | 0.4 / 0.6 / 0.85 (internal per preset) | — |
| Render DPI | 96 / 150 / 200 (internal per preset) | — |
| Mode format | JPEG (kecil) / PNG (tajam, lebih besar) | JPEG |

Preset mengunci kombinasi DPI+quality agar UI sederhana; slider
advanced opsional di fase 2.

### Interaksi pdfjs-dist dengan Next.js

- `pdfjs-dist` hanya jalan di client — semua pemanggilan dari event
  handler komponen `"use client"`, tidak ada di server component.
- Worker: set `GlobalWorkerOptions.workerSrc` ke
  `pdfjs-dist/build/pdf.worker.min.mjs` — di Next App Router pola
  aman: `new URL("pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url)` atau copy worker ke `public/` saat build.
  **Verifikasi saat implementasi** — versi pdfjs-dist terbaru punya
  breaking changes (lihat catatan AGENTS.md soal Next.js docs di
  `node_modules/next/dist/docs/`).
- Versi `pdfjs-dist` harus kompatibel dengan React 19/Next 16 —
  cek peer deps; kemungkinan butuh versi terbaru (v5.x) yang sudah
  ESM-native.

### Memory & chunking per halaman

- Render **sequential per halaman** (bukan paralel): tiap halaman
  canvas dilepas setelah `toBlob` → embed ke pdf-lib doc.
- Peak memory ≈ 1 canvas (≈ DPI² × 4 bytes) + PDFDocument output.
  Untuk PDF 100 halaman, total waktu linear — tampilkan progress
  "Compressing page 12 of 100".
- Guard: tolak file > 50 MB atau > 300 halaman di fase parsing awal
  (`getDocument` → `numPages`) dengan pesan jelas.
- `canvas.toBlob` quality hanya berlaku untuk `image/jpeg` /
  `image/webp`; PNG selalu lossless.

### Pipeline kompresi

```
File PDF → pdfjs.getDocument(arrayBuffer)
  → per halaman (sequential):
      page.render(canvas @ DPI) → canvas.toBlob(jpeg, quality)
      → bytes → PDFDocument embedJpg/embedPng
      → page.drawImage cover/fit mediaBox asli
  → doc.save({ useObjectStreams: true })
  → Blob → object URL → download
```

- Ukuran media box halaman diambil dari `page.getViewport({scale:1})`
  supaya aspect ratio output sama dengan input.
- `useObjectStreams: true` pada save — output lebih kecil.

### Error handling

- PDF terenkripsi/password → `getDocument` throw → status `error`
  dengan pesan "PDF protected" (sama seperti pdf-merge).
- PDF korup/non-PDF → `error: "invalid"`.
- Render gagal per halaman → abort dengan pesan, bukan output
  setengah jadi.
- Hasil **lebih besar** dari input → tetap tampilkan download tapi
  beri peringatan jujur ("hasil lebih besar — coba preset lebih
  agresif atau mode JPEG"). Jangan klaim selalu lebih kecil.

### Download

- Pola sama seperti `PdfMergeTool`: `Blob` → `URL.createObjectURL`
  → `<a download>` → revoke setelah ~10 detik.
- Nama output: `{namafile-asli}-compressed.pdf`.

## Struktur File

```
app/(main)/tools/pdf-compress/page.tsx              # route, metadata, Suspense + skeleton
components/tools/pdf-compress/
  PdfCompressTool.tsx                               # orchestrator ("use client")
  CompressDropzone.tsx                              # single-file dropzone (pola PdfDropzone)
  CompressControls.tsx                              # preset segmented control + mode JPEG/PNG + info size
  CompressProgress.tsx                              # progress bar + "page i of n"
  CompressResult.tsx                                # perbandingan size before/after + tombol download
  ToolSeo.tsx                                       # "How to Use" + FAQ + privacy note (copy pola pdf-merge)
lib/pdf/
  compress.ts                                       # getPdfPageCount(), compressPdf(), classifyPdfError()
docs/plan-pdf-compress.md                           # file ini
lib/i18n/{id,en,jp}.ts                              # + section toolsPdfCompress, + menu.items.pdfCompress
lib/seo.ts                                          # + toolsPdfCompress metadata
app/sitemap.ts                                      # + { path: "/tools/pdf-compress", priority: 0.7 }
components/global/Menu.tsx                          # + item kategori contentCreator, ikon lucide (FileDown/FileArchive)
package.json                                        # + pdfjs-dist (pdf-lib sudah ada)
```

## Fitur v1

### Input

- Drag & drop / file picker — `accept: application/pdf`, **single
  file** saja (v1)
- Limit: **maks 50 MB per file**, **maks 300 halaman** — dicek setelah
  `getDocument` resolve `numPages`
- Setelah file valid: tampilkan nama, size, jumlah halaman, dan
  halaman pertama sebagai thumbnail preview (render page 1 ke canvas
  kecil — bonus UX, murah karena pdfjs sudah loaded)

### Kontrol kompresi

- **Preset** (segmented buttons): `Ekstrem` (DPI 96, JPEG q0.4),
  `Seimbang` (DPI 150, JPEG q0.6), `Hampir asli` (DPI 200, JPEG q0.85)
- **Mode**: toggle `JPEG` / `PNG` (PNG = lossless, cocok dokumen teks)
- Info real-time: estimasi "target ≈ {x}% dari ukuran asli" (teks
  statis per preset — jangan klaim presisi)

### Proses & output

- Tombol **Compress** — disabled saat belum ada file valid atau
  sedang proses
- Progress: bar keseluruhan + teks "Compressing page {i} of {n}"
- Setelah selesai: kartu hasil menampilkan
  `{sizeAsli} → {sizeHasil}` + badge pengurangan % (hijau) atau
  peringatan (merah) bila hasil ≥ input
- Tombol **Download {name}-compressed.pdf** + **Compress again /
  Reset**

### Konten SEO (`ToolSeo`)

- Copy struktur `pdf-merge/ToolSeo.tsx`: 3 langkah, FAQ (apakah
  aman/privasi, PDF teks jadi gambar, file besar limit, PDF
  terenkripsi tidak bisa, kapan hasil lebih besar), related tool
  link ke `/tools/pdf-merge`, privacy note

## Integrasi Site

| File | Perubahan |
|---|---|
| `app/(main)/tools/pdf-compress/page.tsx` | Server component + `pageMetadata.toolsPdfCompress` + Suspense + skeleton |
| `lib/seo.ts` | tambah `toolsPdfCompress` metadata |
| `app/sitemap.ts` | `{ path: "/tools/pdf-compress", priority: 0.7 }` |
| `components/global/Menu.tsx` | item baru kategori contentCreator, ikon `FileDown`/`FileArchive` (lucide) |
| `lib/i18n/id.ts` `en.ts` `jp.ts` | section `toolsPdfCompress` — semua teks UI + FAQ; `menu.items.pdfCompress.label` |
| `package.json` | `npm i pdfjs-dist` |

### i18n keys (`toolsPdfCompress`)

`eyebrow`, `title`, `subtitle`, `dropTitle`, `dropHint`,
`emptyTitle`, `emptyText`, `pages`, `fileInfo`,
`preset.{extreme,balance,nearOriginal}`, `mode.{jpeg,png}`,
`estimate`, `compress`, `compressing` (`Compressing page {i} of
{n}`), `download`, `reset`, `result` (`{before} → {after}`),
`saved` (`{pct}% smaller`), `largerWarning`,
`errors.{invalidType,tooLarge,tooManyPages,encrypted,invalid,
compressFailed}`,
`seo.{howTitle,steps,faqTitle,faq,relatedToolEyebrow,relatedToolTitle,privacyNote}`

## Batasan & Risiko

- **Kualitas vs ukuran**: render-ulang = generasi loss; preset
  "Hampir asli" tetap lossy untuk JPEG. PNG mode lossless tapi
  output bisa lebih besar dari input untuk PDF teks.
- **Teks jadi raster**: output tidak searchable/selectable —
  wajib di FAQ. Untuk user yang butuh teks utuh, tool ini bukan
  pilihan tepat (tapi tetap berguna untuk scan).
- **Memory browser**: canvas per halaman + PDFDocument output;
  sequential render menjaga peak ≈ 1 halaman + output doc.
  File 50MB+/300 halaman bisa crash tab di device lemah → limit
  keras + pesan jelas.
- **Waktu proses linear**: 300 halaman × ~100-300ms/halaman =
  30-90 detik — progress UI wajib ada; tidak ada cancel di v1
  (fase 2).
- **pdfjs-dist compat**: versi terbaru (v5.x) ESM-only, worker
  setup berbeda dari v4 — verifikasi import pattern & workerSrc
  di Next 16 saat implementasi.
- **Bundle size**: pdfjs-dist ~1MB+ gz (termasuk worker) — lazy
  `await import("pdfjs-dist")` di handler upload/kompres untuk
  keep initial chunk kecil.
- **Browser support**: `canvas.toBlob` universal; `OffscreenCanvas`
  tidak dipakai (butuh DOM canvas biasa — fine untuk tool page).
- **Hasil lebih besar**: PDF yang sudah optimal (teks-based,
  compressed streams) akan membesar — tampilkan peringatan jujur,
  jangan blokir download.

## Urutan Implementasi

1. `npm i pdfjs-dist` (cek versi stabil >7 hari, ESM compat)
2. `lib/pdf/compress.ts` — `inspectPdf(buffer)` (numPages+validasi),
   `compressPdf(file, {preset, mode}, onProgress)`,
   `classifyPdfError`, `formatBytes`, preset constants
3. `CompressDropzone.tsx` (single file, reuse pola `PdfDropzone`)
4. `CompressControls.tsx` (preset + mode toggle + estimasi)
5. `CompressProgress.tsx` + `CompressResult.tsx`
6. `PdfCompressTool.tsx` — orchestrator: state file/preset/progress/
   result, lazy `import("pdfjs-dist")`, thumbnail preview page 1
7. `app/(main)/tools/pdf-compress/page.tsx` + `ToolSeo`
8. i18n dictionaries (id → en → jp)
9. `lib/seo.ts`, `sitemap.ts`, `Menu.tsx`
10. Verifikasi: `npm run lint`, `npm run build`, uji manual
    upload→compress→download di Chrome + Safari + mobile;
    uji PDF scan besar & PDF terenkripsi

## Di Luar Scope

- **Multi-file compress** — fase 2 (antrean sequential, reuse
  pola list pdf-merge)
- **Slider DPI/quality advanced** — fase 2
- **Compress tanpa rasterize** (stream recompress via WASM
  Ghostscript/qpdf) — dipertimbangkan fase 2 bila kualitas
  kurang; perhatikan lisensi & bundle size
- **Preview per halaman / pilih halaman** — fase 2 (butuh
  thumbnail grid + page selection, pola pdfjs render)
- **Batch ZIP output** — fase 2
- **Cancel proses** — fase 2
- **Server-side processing** — bukan tujuan tool ini

## Checklist Konten Pasca-Implementasi

- [ ] Tool tayang di `/tools/pdf-compress`
- [ ] Minimal 1 artikel panduan (mis. "cara kompres PDF scan
      tanpa upload ke server") di `/articles` (format `.md` +
      `.body.html` — lihat `docs/articles/`)
- [ ] `relatedTool` artikel mengarah ke tool baru; cross-link
      artikel dengan `/tools/pdf-merge`
- [ ] Menu & sitemap ter-update; i18n lengkap id/en/jp
