# Plan: Vocal Only Tool — `/tools/vocal-only`

> Status: **draft — menunggu approval**

## Tujuan

Menambahkan tool "vocal only" (source separation) ke personal website.
User upload lagu → server memisahkan **vocal** dan **instrumental**
(hasil sampingan gratis: karaoke backing track) → user download hasilnya.

Berbeda dari tool existing (`slowed-reverb`, `8d-audio`) yang 100%
client-side: tool ini **wajib server-side** karena butuh model AI
(Demucs/Mel-RoFormer) yang tidak mungkin jalan layak di browser.

## Keputusan Arsitektur

### Engine: server-side Python service (FastAPI)

- **Model**: `htdemucs` via library `audio-separator` (python-audio-separator)
  — wrapper yang support banyak model (Demucs, MDX-Net, BS/Mel-RoFormer)
  dan output WAV/MP3. Mulai dari `htdemucs` (non-finetuned); upgrade
  ke `htdemucs_ft` / `mel_band_roformer` bila kualitas kurang.
- **Runtime**: Docker container terpisah dari Next.js — Vercel/serverless
  TIDAK cukup (timeout + memory). Deploy ke VPS/cloud (Railway/Fly.io/
  Render/self-hosted).
- **Hardware**: CPU multi-core cukup untuk awal; GPU opsional untuk
  throughput. Perkiraan RTF Demucs CPU ~0.1–0.5× → lagu 4 mnt ≈
  8–40 mnt di CPU lemah. **Wajib benchmark dulu sebelum launch.**

### Job queue — TIDAK synchronous

Inference bisa bermenit-menit; HTTP request pasti timeout.

- Queue: **Redis + worker** (RQ/Celery), atau antrian DB sederhana
  (tabel `SeparationJob` di Postgres — sudah ada via Prisma) untuk
  skala personal website yang kecil.
- Job states: `queued → processing → done | failed`
- Worker: pull file dari storage → jalankan separation → simpan hasil
  → update status job.

### File storage

- Upload disimpan di **object storage** (S3/R2/MinIO) atau disk
  ephemeral dengan cleanup — BUKAN di database.
- Hasil (2 stem WAV) di storage yang sama dengan **signed URL expire**
  (mis. 1 jam) untuk download.
- **Privacy/retensi**: file user auto-delete setelah job selesai
  + TTL hard limit (mis. 24 jam). Dilaporkan jujur di halaman tool
  dan Privacy Policy — ini selling point privasi.

### Kenapa bukan client-side / API pihak ketiga

- Client-side (ONNX Runtime Web): privasi maksimal tapi model puluhan
  MB, inference sangat lambat di mobile, kualitas turun karena kuantisasi.
- API pihak ketiga: mahal per request + file user lewat pihak ketiga.
- Server-side sendiri: kualitas terbaik, biaya tetap bisa dikontrol,
  privasi terjaga (tidak lewat pihak ketiga).

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript — API routes + UI
- Python 3.11+ FastAPI service (`services/separator/` atau repo terpisah)
- `audio-separator` (pip) — load model `htdemucs`, output stems
- Redis (opsional, jika job queue pakai Redis) / Postgres `SeparationJob`
- Prisma — tabel job status baru
- shadcn/ui, `react-dropzone`, `lucide-react` — sudah ada
- i18n `lib/i18n/{id,en,jp}.ts`; `lib/seo.ts` + `app/sitemap.ts` +
  `components/global/Menu.tsx`

## Struktur File (perkiraan)

```
app/(main)/tools/vocal-only/page.tsx             # route, metadata, Suspense
components/tools/vocal-only/
  VocalOnlyTool.tsx                              # orchestrator upload→poll→download
  JobStatusCard.tsx                              # status queued/processing/done/failed + progress
  StemsDownload.tsx                              # 2 tombol download (vocal + instrumental)
  ToolSeo.tsx                                    # konten SEO + FAQ
app/api/tools/separate/route.ts                  # POST upload → buat job → return jobId
app/api/tools/separate/[jobId]/route.ts          # GET status + signed download URLs
lib/audio/
  # reuse: engine.ts (decode untuk preview), wav.ts
services/separator/                               # Python service (bisa repo terpisah)
  main.py                                        # FastAPI app: POST /jobs, GET /jobs/{id}
  worker.py                                      # queue consumer → audio-separator → storage
  Dockerfile
  requirements.txt                               # fastapi, audio-separator, boto3/dll
prisma/schema.prisma                             # + model SeparationJob
```

`AudioUploader.tsx` & `TransportBar.tsx` reuse dari
`components/tools/_shared/` untuk preview original (opsional di v1 —
preview hasil butuh signed URL, bisa ditambah fase 2).

## Fitur v1

### Input

- Drag & drop / file picker, accept `audio/*` — sama seperti tool lain
- Validasi client + server: MP3/WAV/OGG/FLAC/M4A, max 100 MB,
  durasi maks ~10 mnt (cegah abuse compute)
- File di-upload via `POST /api/tools/separate` → server simpan ke
  object storage → enqueue job → return `{ jobId }`

### Pemrosesan (server)

- Worker ambil job `queued`, proses via `audio-separator` model `htdemucs`
- Output: `vocals.wav` + `instrumental.wav` (24-bit/44.1kHz stereo)
- Update status job di DB; tulis signed URL ke hasil
- Auto-cleanup: hapus file setelah download ATAU TTL 24 jam (mana yang
  tercapai dulu)

### Output UI

- Status realtime via **polling** `GET /api/tools/separate/:jobId`
  tiap 3–5 detik (WebSocket/SSE = fase 2 bila perlu)
- Progress: tahap `queued → processing → done` (estimasi waktu kasar
  berdasarkan durasi file, mis. "~X menit")
- Setelah done: 2 card download — **Vocal Only** dan **Instrumental
  (Karaoke)** — masing-masing WAV; MP3 encode = fase 2
- Error state: `failed` → pesan user-friendly + saran (file rusak /
  format tidak didukung / coba lagi)
- Notice UI: "File diproses di server dan dihapus otomatis dalam 24 jam"

### Kontrol (v1 minimal)

| Kontrol | Opsi | Catatan |
|---|---|---|
| Quality | `htdemucs` (default) / `htdemucs_ft` | FT lebih lambat, kualitas lebih baik — admin-only dulu via `/api/tools/features` |
| Output | Vocal + Instrumental | fixed di v1; pilihan stem lain fase 2 |

### Rate limit & akses (wajib — compute mahal)

- Publik: mis. **3 job/hari per user** (session) atau per IP — tabel
  `ToolUsage` atau kolom counter di `SeparationJob`
- Admin: unlimited via `getCurrentUser().role === "admin"` — pola sama
  seperti feature gate `driftEnabled` di `/api/tools/features`
- Concurrent job cap per user: 1 (cegah spam upload)
- Pertimbangkan gate penuh admin-only di awal (seperti Drift) sampai
  infra stabil — **rekomendasi: launch admin-only, buka publik setelah
  benchmark + cost diketahui**

## Integrasi Site

| File | Perubahan |
|---|---|
| `app/(main)/tools/vocal-only/page.tsx` | Server component + `pageMetadata.toolsvocal` + Suspense + skeleton |
| `lib/seo.ts` | tambah `toolsvocal` metadata |
| `app/sitemap.ts` | `{ path: "/tools/vocal-only", priority: 0.7 }` |
| `components/global/Menu.tsx` | item baru kategori contentCreator, ikon `Mic`/`AudioLines` (lucide) |
| `lib/i18n/id.ts` `en.ts` `jp.ts` | section `toolsvocal` — semua teks UI + FAQ |
| `prisma/schema.prisma` | model `SeparationJob` (lihat bawah) |

### Schema Prisma (draft)

```prisma
model SeparationJob {
  id          String   @id @default(cuid())
  userId      String?  // null = anon/IP-limited
  status      String   // queued | processing | done | failed
  inputKey    String   // object storage key file upload
  vocalKey    String?
  instKey     String?
  durationSec Int?
  model       String   @default("htdemucs")
  error       String?
  expiresAt   DateTime // hard TTL cleanup
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

## Arsitektur Alur

```
Browser ──upload──> Next.js POST /api/tools/separate
                        │ validasi (type/size/durasi) + rate limit
                        ▼
                   Object storage (input file)
                        │ insert SeparationJob(queued)
                        ▼
                   return { jobId }

Worker (Python service) ──poll DB/queue──> job queued
                        │ download input → audio-separator
                        │ → vocals.wav + instrumental.wav → storage
                        ▼
                   update job done + result keys

Browser ──poll 3-5s──> GET /api/tools/separate/:jobId
                        │ status + signed URLs (expire 1 jam)
                        ▼
                   user download WAV

Cleanup job (cron/worker): file > expiresAt → delete storage objects
```

## Batasan & Risiko

- **Latency inference CPU**: lagu 4 mnt bisa 8–40 mnt di CPU lemah —
  UX harus jujur dengan estimasi; opsi: mulai admin-only sampai
  benchmark, GPU bila traffic nyata, atau model lebih ringan.
- **Biaya storage/bandwidth**: 3 file per job; auto-delete wajib.
- **Abuse**: rate limit + max durasi + concurrent=1 per user —
  tanpa ini compute bisa habis oleh scraper.
- **Kualitas model**: `htdemucs` OK untuk vocal/instrumental umum;
  stem lain (drums/bass/guitar) butuh model berbeda — fase 2.
- **Format output**: WAV besar (~40MB/lagu stereo). MP3 encode
  server-side (ffmpeg/lameenc) = fase 2; pertimbangkan dari awal bila
  UX download penting.
- **Legal**: user upload lagu berhak cipta → Anda memprosesnya. Terms
  harus melarang konten ilegal; file dihapus otomatis; jangan simpan.
- **Next.js timeout**: API routes hanya untuk validasi + enqueue —
  JANGAN proxy inference lewat route (akan timeout & makan memory).
- **DB sebagai queue**: untuk skala kecil OK; kalau job menumpuk,
  migrasi ke Redis queue tanpa ubah kontrak API.

## Urutan Implementasi

1. Benchmark: jalankan `audio-separator` `htdemucs` di mesin target,
   ukur RTF & RAM untuk lagu 3–4 mnt → putuskan CPU vs GPU & model.
2. Setup object storage + Python service `services/separator/`
   (FastAPI + worker + Dockerfile) — endpoint `/jobs` saja.
3. Prisma `SeparationJob` + migration.
4. API routes Next.js: `POST /api/tools/separate` (validasi, upload
   ke storage, insert job), `GET /api/tools/separate/[jobId]`
   (status + signed URL), rate limit + admin check.
5. Frontend `components/tools/vocal-only/` + route page + i18n + SEO.
6. Cleanup job (TTL `expiresAt`) — cron atau worker-side.
7. Verifikasi: `npm run lint`, `npm run build`, uji end-to-end
   upload→queue→done→download; uji rate limit & anon access.
8. **Launch admin-only** via feature flag; buka publik setelah
   benchmark cost & stabilitas.

## Di Luar Scope

- MP3/OGG output encode (fase 2 — butuh ffmpeg/lameenc di service)
- Preview A/B hasil di browser sebelum download (fase 2 — signed URL
  bisa diputar langsung)
- Stem tambahan (drums, bass, guitar, piano) — butuh model multi-stem
- WebSocket/SSE progress realtime — polling cukup untuk v1
- Upload resume/chunked untuk file besar — v1 single-shot POST
- Client-side fallback mode

## Checklist Konten Pasca-Implementasi

- [ ] Tool tayang di `/tools/vocal-only` (admin-only dulu)
- [ ] Privacy/Terms diperbarui: retensi file, auto-delete 24 jam
- [ ] Minimal 1 artikel panduan vocal remover/karaoke di `/articles`
- [ ] `relatedTool` artikel mengarah ke tool baru
- [ ] Tidak ada konten berhak cipta di halaman tool
- [ ] Rate limit teruji; signed URL expire terverifikasi
