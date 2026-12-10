# Plan: 8D Audio Tool — `/tools/8d-audio`

> Status: **draft — menunggu approval**

## Tujuan

Menambahkan tool audio client-side "8D audio" ke personal website.
100% pemrosesan di browser — tanpa API route, tanpa database, tanpa
upload file ke server. Pola arsitektur mengikuti `/tools/slowed-reverb`.

"8D audio" = efek spasial di mana sumber suara mengorbit pendengar
(pan kiri-kanan kontinu + reverb), populer untuk konten TikTok/Shorts.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Web Audio API (`AudioContext`, `OfflineAudioContext`,
  `PannerNode` HRTF, `StereoPannerNode` fallback, `ConvolverNode`,
  `BiquadFilterNode`, `GainNode`)
- `soundtouchjs` — opsional v2 untuk mode tempo/pitch (sudah terinstall)
- `react-dropzone` — upload (sudah terinstall)
- shadcn/ui — `Slider`, `Select`, `Switch`, `Button` (sudah ada)
- i18n — `lib/i18n/{id,en,jp}.ts` (bahasa utama: Indonesia)
- `lib/seo.ts` + `app/sitemap.ts` + `components/global/Menu.tsx`

## Keputusan Teknis

### Spatial engine v1: `PannerNode` + HRTF (binaural)

- Orbit dimodelkan dalam **3D**: sumber suara bergerak pada lingkaran
  mengelilingi listener — `x = r·cos θ`, `z = r·sin θ`, `y` konstan
  (sedikit di atas telinga, mis. 0.15–0.3 m).
- `PannerNode` dengan `panningModel: "HRTF"`, `distanceModel: "inverse"`,
  `refDistance` di-set agar loudness stabil saat orbit.
- Listener di-set sekali saat chain dibangun: position `(0,0,0)`,
  forward `(0,0,-1)`, up `(0,1,0)` — `listener.positionX/Y/Z` dsb.
  adalah `AudioParam` di spec modern.
- `positionX/Y/Z` source adalah `AudioParam` → di-automate via
  `setValueCurveAtTime` (export) dan scheduling yang sama untuk preview.
- **Orbit di-sync ke posisi lagu** (bukan waktu dinding): phase dihitung
  dari `songTime = percentagePlayed × duration`, sehingga pause/seek
  tidak merusak posisi orbit.
- Reverb tap **setelah** node panner → wet ikut bergerak mengikuti sumber.
- **Mode fallback "Speaker"**: toggle Binaural (HRTF) ↔ Stereo Pan
  (`StereoPannerNode` + pan sinusoidal) — HRTF terdengar rusak di
  speaker, jadi user bisa pilih sesuai output. Keduanya berbagi
  orbit-curve generator yang sama (3D → proyeksi pan untuk mode stereo).

### Motion modes (pola gerak orbit)

- **Orbit** (default): lingkaran mulus periodik — `x = r·cos θ`,
  `z = r·sin θ`, `y` konstan sedikit di atas telinga.
- **Drift**: gerakan organik "mengembara" — value noise 1D terhadap
  waktu di-map ke arah random pada shell 3D (hemisphere atas, `y > 0`).
  Path smooth tapi tidak pernah berulang persis.
- **Seeded RNG**: semua path di-generate dari seed angka → kurva
  deterministik. Preview dan export memakai kurva yang sama, sehingga
  hasil download = yang didengar. Tombol **Randomize** mengganti seed
  → path baru setiap klik, tetap konsisten preview↔export.
- Parameter existing tetap berlaku di kedua mode: Width = radius
  shell, Height = rentang elevasi, Period = kecepatan orbit / frekuensi
  drift.

### Catatan kualitas

- HRTF menghasilkan **binaural** — hanya benar di headphone. UI wajib
  menampilkan notice "Best with headphones".
- Safari: `panningModel: "HRTF"` didukung tidak merata — beberapa
  versi fallback ke `equalpower`. Karena ada mode Stereo Pan, degradasi
  tetap terdengar masuk akal.

## Struktur File

```
app/(main)/tools/8d-audio/page.tsx               # route, metadata, Suspense
components/tools/8d-audio/
  EightDTool.tsx                                 # orchestrator ("use client")
  SpatialControls.tsx                            # period, direction, width, wet, reverb
  OrbitVisualizer.tsx                            # animasi titik orbit (SVG/CSS)
  ToolSeo.tsx                                    # konten SEO + FAQ
lib/audio/
  spatial.ts                                     # orbit/drift curve generator + seeded PRNG
  spatial-graph.ts                               # build chain 8D (preview & offline)
  # reuse tanpa ubah:
  engine.ts                                      # AudioContext + decodeAudioFile
  graph.ts                                       # pola dry/wet + updateEffectParams
  impulse.ts / presets.ts                        # IR + preset reverb
  pitch.ts / render.ts / wav.ts                  # SoundTouch + WAV encoder
```

`AudioUploader.tsx` dan `TransportBar.tsx` di
`components/tools/slowed-reverb/` diekstrak/diduplikasi ke folder
`components/tools/_shared/` (atau di-import langsung bila tidak
menimbulkan coupling aneh).

## Fitur v1

### Input

- Drag & drop / file picker, accept `audio/*` — sama seperti slowed+reverb
- Validasi: MP3/WAV/AAC/OGG/FLAC, max 100 MB, peringatan durasi > 6 mnt
- `decodeAudioData` dengan fallback callback-style (Safari lama)

### Kontrol (parameter user)

| Kontrol | Range | Implementasi |
|---|---|---|
| Spatial Mode | Binaural (HRTF) / Speaker (Stereo Pan) | toggle — default Binaural |
| Motion | Orbit / Drift (+ tombol Randomize) | `motion` + `seed` di settings |
| Orbit Period | 4–30 detik/putaran (step 1) | `positionX/Y/Z` / `pan` automation; di Drift = kecepatan noise |
| Direction | clockwise / counter-clockwise | tanda phase orbit (Orbit saja; disabled di Drift) |
| Width | 0–100% | radius orbit/shell (Binaural) / amplitudo pan (Speaker) |
| Height | 0–100% | elevasi orbit di atas telinga (Binaural saja; hidden di mode Speaker) |
| Reverb preset | select | reuse `presets.ts` + `impulse.ts` |
| Wet | 0–100% | parallel dry/wet (reuse pola `graph.ts`) |
| EQ Low/Mid/High | ±12 dB | 3× `BiquadFilterNode` shelf (reuse) |

Preset cepat (chips): **Subtle** (period 20s, width 40%), **Cinematic**
(12s, width 80%), **TikTok Vibe** (8s, width 100%, wet tinggi).

### Output

- Preview real-time: play/pause + progress bar (reuse `TransportBar`)
- Export: `OfflineAudioContext` → encode WAV PCM 16-bit → download
  `<namafile>-8d.wav`
- Progress indicator per tahap render
- Catatan UI: "Best with headphones" — 8D di speaker terdengar aneh

## Arsitektur Audio Graph

```
Preview:
BufferSource → [opsional SoundTouch] → EQ → PannerNode(HRTF)
                                       → dryGain ──────────→ master → destination
                                       → preDelay → Convolver(IR) → wetGain ──↗

Mode Speaker: StereoPannerNode menggantikan PannerNode pada posisi sama.

Export: graph identik di OfflineAudioContext → startRendering()
        → encodeWav → Blob
```

- Orbit curve digenerate sebagai `Float32Array` per param
  (`positionX/Y/Z` untuk Binaural, `pan` untuk Speaker) sesuai durasi
  lagu; untuk file panjang sampling ~50–100 titik/detik cukup.
- `positionX/Y/Z` dan `pan` masing-masing `AudioParam` — automation
  identik untuk preview (`AudioContext`) dan export
  (`OfflineAudioContext`), jadi hasil export = preview.
- Listener setup dilakukan sekali per chain build (position, forward,
  up vector).
- `AudioContext` lazy-init pada user gesture pertama.

## Fase 2 (TERIMPLEMENTASI): Admin-Only Gate untuk Mode Drift

Mode **Drift disembunyikan total untuk publik** — hanya admin yang
dapat mengaksesnya (lewat session login yang sudah ada). Mode Orbit
tetap gratis & unlimited untuk semua orang.

> Status: **sudah diimplementasikan** — API route
> `app/api/tools/features/route.ts` (GET → `{ driftEnabled }` via
> `getCurrentUser()` role admin), fetch sekali di `EightDTool`,
> gate di `handleSpatial` (drift dipaksa ke orbit untuk non-admin),
> dan opsi Drift tidak dirender di `SpatialControls`. Tanpa DB.

### API route `app/api/tools/features/route.ts` (atau sejenisnya)

- `GET` → response `{ driftEnabled: boolean }`
- Server cek `getCurrentUser()` (`lib/auth/dal.ts`) →
  `role === "admin"` → `driftEnabled: true`; selain itu `false`
- Pola route mengikuti `app/api/chat/route.ts` yang sudah ada
- Session cookie (`lib/session.ts`, JWT httpOnly) otomatis terkirim
  karena same-origin — tidak ada mekanisme auth baru

### Client

- Saat load, fetch status fitur → `motion = "drift"` hanya dirender
  untuk admin; non-admin tidak melihat opsi Drift sama sekali
- Tidak ada deviceId, tidak ada localStorage flag, tidak ada kuota

### Alternatif yang dipertimbangkan (tidak dipakai)

- **Daily limit 1×/hari** via tabel `ToolUsage` + deviceId — lebih
  kompleks, soft limit (bisa di-reset), dan tidak diperlukan kalau
  tujuannya hanya "fitur eksklusif untuk admin"
- **Secret URL token** (`?key=...` vs `DRIFT_KEY` env) — jalan, tapi
  session admin lebih aman dan tidak ada secret yang bisa bocor
- **SQL injection / backdoor** — BUKAN opsi: Prisma sudah
  parameterized, dan celah sengaja = vulnerability untuk semua orang

## Integrasi Site

| File | Perubahan |
|---|---|
| `app/(main)/tools/8d-audio/page.tsx` | Server component + `pageMetadata.tools8d` + Suspense + skeleton |
| `lib/seo.ts` | tambah `tools8d` metadata (judul "Alat 8D Audio", deskripsi SEO) |
| `app/sitemap.ts` | `{ path: "/tools/8d-audio", priority: 0.7 }` |
| `components/global/Menu.tsx` | item baru kategori contentCreator, ikon `Orbit`/`Disc3` (lucide), label dari dict |
| `lib/i18n/id.ts` `en.ts` `jp.ts` | section `tools8d` — semua teks UI + FAQ |

### Konten SEO (server-rendered, `ToolSeo`)

- H1 + deskripsi singkat
- "Cara pakai" 3 langkah
- FAQ: apa itu 8D audio, kenapa pakai headphone, format & limit file,
  privasi (file tidak diupload)
- Internal link ke `/tools/slowed-reverb` (dan sebaliknya bila relevan)

## Batasan & Risiko

- Memory: sama seperti slowed+reverb — buffer ≈ durasi × 44100 × 4B ×
  channel; OfflineAudioContext butuh ~2× → limit 100MB / peringatan > 6 mnt
- Path dibatasi di **hemisphere atas** (`y > 0`) — sumber yang "masuk
  ke kepala" (`y < 0`) terdengar aneh
- Seeded RNG (mis. mulberry32 — ~10 baris, tanpa dependency) untuk
  mode Drift; seed disimpan di settings agar preview = export
- Orbit curve untuk lagu 6 menit @ 100 titik/detik ≈ 36rb float per
  param (×3 untuk 3D) — masih ringan
- **HRTF hanya benar di headphone** — mode Speaker (Stereo Pan) wajib
  ada sebagai fallback; UI harus menjelaskan perbedaannya
- Safari: `panningModel: "HRTF"` support tidak merata (bisa fallback
  `equalpower`); `StereoPannerNode` modern didukung — mode Speaker
  adalah jaring pengaman
- PannerNode HRTF output stereo binaural — pastikan `OfflineAudioContext`
  di-init 2 channel (sudah default di `render.ts`)
- Listener orientation default (0,0,-1) — verifikasi di browser target;
  salah orientasi = orbit terdengar mirror (masih usable, tapi cek)
- Konten demo/preview (jika ada sample audio): HARUS orisinal/royalty-free
  — jangan pakai lagu berhak cipta (kebijakan AdSense)
- Next 16: boundary `"use client"` cukup

## Urutan Implementasi

1. `lib/audio/spatial.ts` — seeded PRNG (mulberry32) + curve generator:
   `orbitPositionAt(t, period, direction, radius, height)` dan
   `driftPositionAt(t, period, seed, radius, heightRange)` → `{x,y,z}`
   + proyeksi `pan` untuk mode Speaker +
   `buildOrbitCurves(duration, settings)` → Float32Array per param
2. `lib/audio/spatial-graph.ts` — `buildSpatialChain(ctx, eq, reverb,
   spatial, mode)` (mode: `"binaural" | "speaker"`) +
   `updateSpatialParams` + `scheduleOrbit(ctx, node, curves, startTime,
   songOffset)` untuk preview
3. `components/tools/8d-audio/*` — controls, visualizer, orchestrator
4. Refactor/discovery `AudioUploader` + `TransportBar` untuk reuse
5. `app/(main)/tools/8d-audio/page.tsx` + `ToolSeo`
6. i18n dictionaries (id → en → jp)
7. `lib/seo.ts`, `sitemap.ts`, `Menu.tsx`
8. Verifikasi: `npm run lint`, `npm run build`, uji manual
   upload→edit→preview→export di Chrome + Safari

## Di Luar Scope

**v1 (tidak dikerjakan sekarang):**

- Custom orbit path (figure-8, spiral, ellips) — v2
- ~~Mode tempo/pitch (SoundTouch "8D slowed")~~ — **sudah diimplementasikan**,
  eksklusif admin via `pitchTempoEnabled` di `/api/tools/features`
- Volume jarak/orbit radius manual (refDistance fixed)
- MP3 export — tetap WAV
- Save/load preset lintas device

**Fase 2 — ditunda, desain sudah ada di atas:**

- Admin-only gate untuk mode Drift (1 API route kecil, tanpa DB —
  cek `getCurrentUser()` role admin)
- Nanti: paywall/langganan sungguhan butuh akun + payment

## Checklist Konten Pasca-Implementasi

- [ ] Tool tayang di `/tools/8d-audio`
- [ ] Minimal 1 artikel panduan 8D audio di `/articles` (format `.md` +
      `.body.html` — lihat `docs/articles/`)
- [ ] `relatedTool` artikel mengarah ke tool baru
- [ ] Tidak ada konten berhak cipta di halaman tool
