# Plan: Slowed + Reverb Audio Tool — `/tools/slowed-reverb`

> Status: **disetujui, dalam implementasi**

## Tujuan

Menambahkan tool audio client-side "slowed + reverb" ke personal website,
terinspirasi slowedandreverb.io. 100% pemrosesan di browser — tanpa API route,
tanpa database, tanpa upload file ke server.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Web Audio API (`AudioContext`, `OfflineAudioContext`, `ConvolverNode`,
  `BiquadFilterNode`, `GainNode`)
- `soundtouchjs` — pitch shift independen tempo (client-side)
- `react-dropzone` — upload (sudah terinstall)
- shadcn/ui — `Slider`, `Select`, `Switch`, `Button` (sudah ada)
- i18n — `lib/i18n/{id,en,jp}.ts` (bahasa utama: Indonesia)
- `lib/seo.ts` + `app/sitemap.ts` + `components/global/Menu.tsx`

## Struktur File

```
app/(main)/tools/slowed-reverb/page.tsx          # route, metadata, Suspense
components/tools/slowed-reverb/
  SlowedReverbTool.tsx                          # orchestrator ("use client")
  AudioUploader.tsx                             # dropzone + validasi file
  TransportBar.tsx                              # play/pause + download
  ReverbControls.tsx                            # preset select + wet/dry/decay/damping
  EqControls.tsx                                # low/mid/high shelf ±12dB
lib/audio/
  engine.ts                                     # AudioContext singleton + decode
  graph.ts                                      # build/rebuild node graph (preview)
  presets.ts                                    # definisi preset reverb
  impulse.ts                                    # generator IR noise buffer + loader file IR
  pitch.ts                                      # wrapper soundtouchjs
  render.ts                                     # OfflineAudioContext → WAV PCM16
  wav.ts                                        # encoder WAV manual
public/audio/ir/                                # opsional: file IR eksternal
```

## Fitur v1

### Input
- Drag & drop / file picker, accept `audio/*`
- Validasi: format MP3/WAV/AAC/OGG/FLAC, max 100 MB, peringatan durasi > 6 mnt
- `decodeAudioData` dengan fallback callback-style (Safari lama)

### Kontrol

| Kontrol | Range | Implementasi |
|---|---|---|
| Speed | 0.50–1.50x (step 0.05) | `BufferSource.playbackRate` (tempo + pitch linked — esensi slowed) |
| Preserve pitch | toggle | SoundTouch pitch compensation |
| Pitch fine-tune | -12..+12 semitone | `soundtouchjs` |
| Reverb preset | select | generated IR / file IR |
| Wet/Dry | 0–100% | `GainNode` send/return |
| Decay | 0.5–6s | parameter IR generator |
| Damping | 0–1 | lowpass di IR tail |
| Pre-delay | 0–100ms | `DelayNode` sebelum convolver |
| EQ Low/Mid/High | ±12 dB | 3× `BiquadFilterNode` shelf |

### Preset Reverb (default)

1. **Elve Den** (default) — medium room, hangat, decay ~2.5s
2. **Cloakroom** — kecil, gelap, decay ~1.5s
3. Basement, Hall, Church — generic, decay lebih panjang

- Preset bisa menunjuk `public/audio/ir/<name>.wav` jika file ada
  (fallback ke generated IR jika tidak)

### Output

- Preview real-time: play/pause
- Export: `OfflineAudioContext` render → encode WAV PCM 16-bit
  → `Blob` → download `<namafile>-slowed-reverb.wav`
- Progress indicator selama render (file panjang butuh waktu + RAM)

## Arsitektur Audio Graph

```
Preview:
BufferSource → [SoundTouch?] → EQ(Low/Mid/High) → dryGain ──→ destination
                                        └→ preDelay → Convolver(IR) → wetGain ──→ destination

Export: graph identik di OfflineAudioContext → startRendering()
        → encodeWav → Blob
```

- Node graph di-rebuild saat preset/IR berubah; parameter (gain, filter freq)
  di-update in-place untuk menghindari click/pop
- `AudioContext` lazy-init pada user gesture pertama (upload/play)
- Reverb return di-route paralel (send/return), dry tetap utuh

## Integrasi Site

| File | Perubahan |
|---|---|
| `app/(main)/tools/slowed-reverb/page.tsx` | Server component + `pageMetadata.tools` + Suspense + skeleton fallback |
| `lib/seo.ts` | tambah `tools` metadata (judul "Alat Slowed + Reverb", deskripsi SEO) |
| `app/sitemap.ts` | `{ path: "/tools/slowed-reverb", priority: 0.7 }` |
| `components/global/Menu.tsx` | item baru, ikon `AudioWaveform` (lucide), label dari dict |
| `lib/i18n/id.ts` `en.ts` `jp.ts` | section `tools` — semua teks UI + FAQ singkat |

### Konten SEO (server-rendered)

- H1 + deskripsi singkat
- "Cara pakai" 3 langkah
- FAQ: apa itu slowed+reverb, nightcore/daycore tips, format & limit file
- Catatan privasi: "file diproses di browser, tidak diupload"

## Batasan & Risiko

- Memory: buffer ≈ durasi × 44100 × 4B × channel; OfflineAudioContext butuh ~2×
  → batasi file 100MB / tampilkan peringatan untuk lagu > 6 menit
- `decodeAudioData` butuh `ArrayBuffer` copy — file besar bisa lambat
- Safari: `webkitAudioContext` fallback + `decodeAudioData` callback API
- WAV export besar (≈ 10 MB/menit stereo 44.1kHz) — wajar, tambahkan catatan
- Next 16: boundary `"use client"` cukup, tidak perlu `next/dynamic` ssr:false

## Urutan Implementasi

1. `lib/audio/*` (engine, impulse, presets, graph, wav, render, pitch)
2. `npm i soundtouchjs` + types
3. Komponen UI `components/tools/slowed-reverb/*`
4. `app/(main)/tools/slowed-reverb/page.tsx` + SEO section
5. i18n dictionaries (id → en → jp)
6. `lib/seo.ts`, `sitemap.ts`, `Menu.tsx`
7. Verifikasi: `npm run lint`, `npm run build`, uji manual upload→edit→export

## Di Luar Scope (v1)

- Save/load preset lintas device (localStorage saja jika perlu)
- MP3 export (butuh encoder berat — WAV dulu)
- Auth/billing/premium tier
- API route / database
