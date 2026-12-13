# Plan: PDF Merge Tool — `/tools/pdf-merge`

> Status: **draft — menunggu approval**

## Tujuan

Menambahkan tool "gabung PDF" (PDF merger) ke personal website.
User upload banyak file PDF → atur urutan → merge menjadi 1 file →
download hasilnya.

100% client-side via `pdf-lib`, mengikuti pola `/tools/audio-cutter`,
`/tools/8d-audio`, dan `/tools/slowed-reverb`. Tool ini **bukan audio**:
tidak ada Web Audio, canvas waveform, atau OfflineAudioContext —
murni parsing + re-assembly PDF di browser.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- **`pdf-lib`** (dependency baru — belum terinstall, ~130KB gzipped,
  pure JS tanpa native/WASM) untuk load, copyPages, save
- `react-dropzone` — multi-file upload (sudah terinstall)
- `@dnd-kit/core` + `@dnd-kit/sortable` + `@dnd-kit/utilities` —
  drag-to-reorder file (sudah terinstall, dipakai admin)
- shadcn/ui — `Button`, `Badge`, `Progress` bila perlu
- i18n — `lib/i18n/{id,en,jp}.ts` (bahasa utama: Indonesia)
- `lib/seo.ts` + `app/sitemap.ts` + `components/global/Menu.tsx`

## Keputusan Teknis

### Merge = copyPages antar PDFDocument, bukan byte concat

- `PDFDocument.load(arrayBuffer)` per file input →
  `merged.copyPages(srcDoc, srcDoc.getPageIndices())` →
  `merged.addPage(...)` per halaman → `merged.save()`.
- Byte-concat PDF (`cat file1.pdf file2.pdf`) **tidak valid** untuk
  PDF modern (xref table, object streams) — pdf-lib me-rebuild
  struktur dengan benar.
- `save({ useObjectStreams: true })` → output lebih kecil &
  kompatibel reader modern.

### Dua fase parsing (hemat RAM)

- **Fase 1 — page count**: saat file masuk, `PDFDocument.load` sekali
  hanya untuk `getPageCount()`, lalu doc di-discard. Tujuan: tampilkan
  badge "{n} pages" di list. Parse ini cepat (metadata only).
- **Fase 2 — merge**: saat user klik Merge, `load` ulang tiap file
  secara **sequential** dengan progress per file. Doc hasil
  (`PDFDocument.create()`) dipegang selama merge, lalu `save()` →
  `Uint8Array` → `Blob` → object URL → download.
- Alasan tidak menyimpan `PDFDocument` per item di state: tiap doc
  parsed menempati puluhan–ratusan MB heap; 20 file besar bersamaan
  bisa crash tab. Re-load sequential menjaga peak memory ≈ 2 doc.

### Urutan array = urutan halaman output

- `PdfItem[]` di state adalah single source of truth. Drag reorder
  via `@dnd-kit/sortable` memutasi array → merge iterate array
  berurutan. Tidak ada konsep "page-level reorder" di v1.
- Hapus file = filter array. Reset = kosongkan array + revoke object
  URL bila ada.

### Error handling per-file

- `pdf-lib` throw saat `load` untuk PDF terenkripsi/password →
  tangkap per file, set `status: "error"`, `error: "encrypted"`.
- File non-PDF / korup → `error: "invalid"`.
- File error tetap tampil di list (badge merah + pesan), bisa dihapus,
  dan **di-skip saat merge** — merge tetap jalan untuk file `ready`.
- Merge butuh ≥ 2 file `ready`; 1 file ready → tombol disabled
  (atau tetap boleh → output = file itu sendiri, diputuskan saat
  implementasi — default: minimal 2).

### Download

- `merged.save()` → `Uint8Array` → `new Blob([bytes], {type:
  "application/pdf"})` → `URL.createObjectURL` → `<a download>` —
  pola sama seperti `handleDownload` di `CutterTool.tsx`.
- Nama output: `merged.pdf` (v1) — opsi `<namafile-pertama>-merged.pdf`
  diputuskan saat implementasi.
- `URL.revokeObjectURL` setelah ~10 detik (pola existing).

### Interaksi pdf-lib dengan Next.js

- `pdf-lib` hanya jalan di client: semua fungsi merge dipanggil dari
  event handler / `useEffect` di komponen `"use client"` — tidak ada
  pemanggilan di server component atau module top-level.
- Tidak perlu `next/dynamic` — bundle pdf-lib ikut chunk client
  komponen tool secara normal. Bila ukuran jadi masalah, lazy-load
  `await import("pdf-lib")` di dalam handler merge (keputusan saat
  implementasi).

## Struktur File

```
app/(main)/tools/pdf-merge/page.tsx              # route, metadata, Suspense + skeleton
components/tools/pdf-merge/
  PdfMergeTool.tsx                               # orchestrator ("use client")
  PdfDropzone.tsx                                # dropzone multi-file (react-dropzone)
  PdfFileList.tsx                                # DndContext + SortableContext wrapper
  PdfFileRow.tsx                                 # 1 baris: drag handle, icon, nama, size, pages, hapus
  MergeProgress.tsx                              # progress bar + status per file
  ToolSeo.tsx                                    # "How to Use" + FAQ + privacy note (copy pola audio-cutter)
lib/pdf/
  merge.ts                                       # getPdfPageCount(), mergePdfFiles(), classifyPdfError()
lib/i18n/{id,en,jp}.ts                           # + section toolsPdfMerge, + menu.items.pdfMerge
lib/seo.ts                                       # + toolsPdfMerge metadata
app/sitemap.ts                                   # + { path: "/tools/pdf-merge", priority: 0.7 }
components/global/Menu.tsx                       # + item kategori contentCreator, ikon lucide
package.json                                     # + pdf-lib
```

## Fitur v1

### Input

- Drag & drop / file picker via `PdfDropzone` — `accept:
  application/pdf` + `.pdf`, `multiple: true`
- Limit: **maks 20 file** per sesi, **maks 100 MB per file**,
  peringatan total > 300 MB (heap browser)
- File masuk → `PdfItem { id, file, name, size, pageCount, status }`;
  page count di-parse background per file (queue sequential agar tidak
  spike CPU)
- Tombol "Add more" / dropzone tetap aktif selama < 20 file —
  file baru di-append ke list

### List & reorder

- `PdfFileList`: vertical list sortable via `@dnd-kit` — drag handle
  `GripVertical`, row lain tidak draggable (hanya handle)
- Row menampilkan: icon `FileText`, nama (truncate), size terformat,
  badge `{n} pages` (atau skeleton saat parsing), tombol hapus `X`
- Status visual: `parsing` (spinner), `ready` (badge pages),
  `error` (border merah + pesan singkat: encrypted/corrupt)
- Empty state: ilustrasi/text "Drop your PDFs here" + hint limit

### Merge & output

- Tombol **Merge {n} PDFs** — disabled saat < 2 file `ready` atau
  sedang merging
- Progress: bar keseluruhan + teks "Merging file 3 of 8 — {nama}";
  file `error` di-skip dan disebut di ringkasan
- Setelah `save()`: tombol **Download merged.pdf** muncul (ganti state
  tombol merge), plus opsi **Merge again / Reset** untuk file baru
- Total halaman output ditampilkan: "Result: ~{sum pages} pages"

### Konten SEO (`ToolSeo`)

- Copy struktur `audio-cutter/ToolSeo.tsx`: 3 langkah, FAQ
  (format & limit, privasi 100% lokal, PDF terenkripsi tidak bisa,
  urutan file = urutan halaman), related tool link, privacy note

## Integrasi Site

| File | Perubahan |
|---|---|
| `app/(main)/tools/pdf-merge/page.tsx` | Server component + `pageMetadata.toolsPdfMerge` + Suspense + skeleton (copy pola `audio-cutter/page.tsx`) |
| `lib/seo.ts` | tambah `toolsPdfMerge` metadata |
| `app/sitemap.ts` | `{ path: "/tools/pdf-merge", priority: 0.7 }` |
| `components/global/Menu.tsx` | item baru kategori contentCreator, ikon `FileStack`/`Files` (lucide) |
| `lib/i18n/id.ts` `en.ts` `jp.ts` | section `toolsPdfMerge` — semua teks UI + FAQ; `menu.items.pdfMerge.label` |
| `package.json` | `npm i pdf-lib` |

### i18n keys (`toolsPdfMerge`)

`eyebrow`, `title`, `subtitle`, `dropTitle`, `dropHint`, `addMore`,
`emptyTitle`, `emptyText`, `pages`, `remove`, `parsing`,
`merge` (`Merge {n} PDFs`), `merging` (`Merging file {i} of {n}`),
`download`, `reset`, `resultPages` (`{n} pages total`),
`errors.{invalidType,tooLarge,encrypted,corrupt,mergeFailed}`,
`seo.{howTitle,steps,faqTitle,faq,relatedToolEyebrow,relatedToolTitle,privacyNote}`

## Batasan & Risiko

- **Memory browser**: `PDFDocument.load` ≈ ukuran file di heap; merge
  sequential menjaga peak ≈ input terbesar + output. File 100MB+
  bisa crash tab di device lemah → limit keras + warning ukuran.
- **PDF terenkripsi**: `pdf-lib` tidak support decrypt — file
  berpassword harus di-skip dengan pesan jelas (bukan crash).
- **Fitur PDF hilang**: `copyPages` membawa halaman apa adanya
  (form fields, annotations, embedded files sebagian) — pdf-lib
  preserve konten halaman tapi **tidak** form fields interaktif
  secara penuh. Komunikasikan di FAQ ("untuk PDF formulir
  interaktif hasil merge mungkin flat").
- **Performa page-count parse**: `PDFDocument.load` full parse —
  untuk PDF raksasa ini sama mahalnya dengan merge itu sendiri.
  Mitigasi: sequential queue + status per file; user tetap bisa merge
  tanpa menunggu semua count selesai (merge load ulang anyway).
- **Touch/drag**: dnd-kit pointer sensors sudah handle touch;
  pastikan drag handle tidak konflik dengan scroll halaman
  (activator = handle only).
- **Output size**: `useObjectStreams: true` mengecilkan output;
  file hasil bisa lebih besar dari jumlah input (struktur rebuild)
  — normal, jangan diklaim "kecil".
- **Bundle**: pdf-lib ~130KB gz — lazy `import()` di handler merge
  bila ingin keep initial chunk kecil.

## Urutan Implementasi

1. `npm i pdf-lib` (cek versi stabil >7 hari)
2. `lib/pdf/merge.ts` — `getPdfPageCount`, `mergePdfFiles(files,
   onProgress)`, `classifyPdfError`, `formatBytes`
3. `PdfDropzone.tsx` + `PdfFileRow.tsx` + `PdfFileList.tsx`
   (dnd-kit sortable)
4. `MergeProgress.tsx`
5. `PdfMergeTool.tsx` — orchestrator: state `PdfItem[]`, parse queue,
   merge handler, download, reset
6. `app/(main)/tools/pdf-merge/page.tsx` + `ToolSeo`
7. i18n dictionaries (id → en → jp)
8. `lib/seo.ts`, `sitemap.ts`, `Menu.tsx`
9. Verifikasi: `npm run lint`, `npm run build`, uji manual
   upload→reorder→merge→download di Chrome + Safari + mobile

## Di Luar Scope

- **Page-level reorder/split** (pilih halaman tertentu dari tiap PDF,
  hapus halaman) — fase 2, butuh thumbnail preview (pdfjs-dist)
  + model `pages[]` per file
- **Rotate/hapus halaman individual** — fase 2 (pdf-lib support,
  butuh UI preview)
- **Compress output PDF** — fase 2 (butuh qpdf WASM atau Ghostscript
  wasm; pdf-lib tidak recompress stream)
- **PDF terenkripsi** — tidak support di v1 (pdf-lib limitation)
- **Merge password-protected dengan password input** — fase 2
- **Server-side processing** — bukan tujuan tool ini

## Checklist Konten Pasca-Implementasi

- [ ] Tool tayang di `/tools/pdf-merge`
- [ ] Minimal 1 artikel panduan (mis. "cara merge PDF tanpa upload
      ke server") di `/articles` (format `.md` + `.body.html` —
      lihat `docs/articles/`)
- [ ] `relatedTool` artikel mengarah ke tool baru
- [ ] Menu & sitemap ter-update; i18n lengkap id/en/jp
