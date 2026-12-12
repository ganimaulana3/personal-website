# Plan: Audio Cutter Tool — `/tools/audio-cutter`

> Status: **draft — menunggu approval**

## Tujuan

Menambahkan tool "potong audio" (audio cutter/trim) ke personal website.
User upload lagu → pilih region start/end di waveform → preview
real-time → download hasil potongan.

100% client-side, mengikuti pola `/tools/8d-audio` dan
`/tools/slowed-reverb`. Ini tool audio paling sederhana di lineup:
tidak butuh `OfflineAudioContext`, effect chain, SoundTouch, atau
visualizer orbit.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Web Audio API — `AudioContext`, `AudioBuffer`,
  `AudioBufferSourceNode` (`offset`/`duration`/`loopStart`/`loopEnd`)
- `<canvas>` 2D untuk waveform (zero dependency)
- `react-dropzone` — upload (sudah terinstall)
- shadcn/ui — `Button`, `Slider` (sudah ada)
- i18n — `lib/i18n/{id,en,jp}.ts` (bahasa utama: Indonesia)
- `lib/seo.ts` + `app/sitemap.ts` + `components/global/Menu.tsx`

## Keputusan Teknis

### Slicing = subarray channel data, bukan re-render

- `AudioBuffer.getChannelData(c)` mengembalikan `Float32Array` mentah
  per channel. Potong = `subarray(startFrame, endFrame)` per channel,
  copy ke `AudioBuffer` baru via `createBuffer` (sudah ada di
  `lib/audio/engine.ts`), lalu encode pakai `encodeWavPcm16`
  (`lib/audio/wav.ts`) — output stereo WAV PCM 16-bit.
- **Tidak ada `OfflineAudioContext` sama sekali** → jauh lebih ringan
  dari slowed+reverb/8d-audio (tidak ada ~2× memory render buffer).
- `startFrame = floor(startSec × sampleRate)`, clamp `0..length`.
  Presisi sample-level gratis — lebih akurat dari seekbar manapun.

### Preview via `AudioBufferSourceNode` offset/duration

- Preview region = satu `BufferSourceNode`:
  `source.start(when, offsetSec, durationSec)` — browser yang handle
  decode/playback, nol engine class baru.
- Loop preview region: `source.loop = true`, `loopStart = offsetSec`,
  `loopEnd = offsetSec + durationSec` (detik dalam buffer).
- Stop = `source.stop()` + disconnect; track posisi playback untuk
  cursor waveform via `getOutputTimestamp`/`context.currentTime` atau
  polling `audioCtx.currentTime` pada rAF (pola sama seperti poll
  `currentTime` di `EightDTool`).
- Seek di dalam region: stop + restart dengan offset baru (presisi
  cukup; lompatan sample-exact tidak wajib di v1).

### Waveform editor = komponen inti (canvas custom)

Satu komponen `WaveformEditor` menggantikan seekbar sebagai UI utama:

- **Render peaks**: min/max per pixel-column dari channel data
  (mixdown stereo→mono dulu: `(L+R)/2` atau max(|L|,|R|) per frame).
  Precompute peaks sekali saat load untuk performa drag/zoom.
- **Selection**: dua handle in/out draggable (pointer events +
  `setPointerCapture`, pola sama seperti seekbar `TransportBar`).
  Opsional v1: drag pada body waveform untuk memindah region.
- **Playback cursor**: garis vertikal tipis di posisi playback.
- **Zoom**: px-per-second adjustable (tombol `+`/`-` atau slider zoom
  kecil) — peaks dihitung ulang per viewport; scroll horizontal untuk
  navigasi. Presisi editing butuh zoom; tanpa zoom, lagu 3 mnt di
  ~700px ≈ 3.9px/detik — terlalu kasar untuk batas sample.
- **Region shading**: area di luar selection di-dim, di dalam terang —
  feedback visual instan untuk "apa yang akan di-cut".

### TransportBar — reuse dengan modifikasi kecil

- `TransportBar` punya seekbar built-in yang redundant dengan
  waveform seek. Tambah prop opsional `showSeek?: boolean`
  (default `true`, backwards-compatible) → cutter set `false`.
- `playbackFraction` tetap dipakai untuk posisi tombol/indikator;
  `durationSec` = durasi **region terpilih** (bukan full track) agar
  label waktu informatif.

### Output: WAV dulu, MP3 fase 2

- WAV PCM 16-bit via `encodeWavPcm16` — zero dependency, langsung jadi.
- MP3/M4A butuh encoder (`lamejs`/`@breezystack/lamejs` di worker, atau
  `MediaRecorder` real-time yang lambat & lossy ganda) → **fase 2**.
- Nama file: `<namafile>-cut.wav` (atau `-cut-<start>-<end>.wav` bila
  multi-region nanti).

## Struktur File

```
app/(main)/tools/audio-cutter/page.tsx            # route, metadata, Suspense
components/tools/audio-cutter/
  CutterTool.tsx                                  # orchestrator ("use client")
  WaveformEditor.tsx                              # canvas peaks + handles + zoom + cursor
  RegionControls.tsx                              # input waktu numerik, loop toggle, zoom
  ToolSeo.tsx                                     # konten SEO + FAQ
lib/audio/
  cutter.ts                                       # sliceBuffer(), peaks generator, time utils
  # reuse tanpa ubah:
  engine.ts                                       # getAudioContext, decodeAudioFile, createBuffer
  wav.ts                                          # encodeWavPcm16
components/tools/_shared/
  AudioUploader.tsx                               # reuse apa adanya
  TransportBar.tsx                                # + prop showSeek opsional
```

## Fitur v1

### Input

- Drag & drop / file picker via `AudioUploader` — accept sama
  (MP3/WAV/AAC/OGG/FLAC, max 100 MB)
- `decodeAudioFile` → `AudioBuffer` full track; simpan di state +
  ref (pola `sourceBufferRef` di `EightDTool`)
- Peringatan durasi > 6 mnt (memory buffer + waveform peaks) —
  reuse pola `LONG_DURATION_SEC`

### Waveform editor

- Peaks waveform full-track dengan zoom horizontal (default muat
  overview seluruh lagu, user zoom ke area target)
- Handle **start** dan **end** draggable; minimum region ~50ms
- Klik pada waveform = set posisi playback cursor (seek preview)
- Loop region toggle (default ON — user dengar potongan berulang)
- Input waktu numerik opsional: `mm:ss.mmm` untuk start/end
  (presisi tanpa zoom)
- Keyboard: arrow keys geser handle terfokus (±10ms, shift ±100ms),
  `[`/`]` set in/out di posisi cursor — accessibility

### Kontrol

| Kontrol | Range | Implementasi |
|---|---|---|
| Start / End | 0..duration, sample-accurate | drag handle / input waktu / keyboard |
| Loop preview | on/off | `loopStart`/`loopEnd` pada BufferSource |
| Zoom | 1–64 px/detik | re-render peaks per viewport |
| Fade in/out | 0–500ms (opsional v1) | gain ramp saat slicing — diputuskan saat implementasi |

### Output

- Preview: play/pause region (loop opsional), cursor sinkron di
  waveform, volume monitor (reuse `TransportBar`)
- Export: `sliceBuffer` → `encodeWavPcm16` → download
  `<namafile>-cut.wav`. Tidak ada progress render yang berarti
  (operasi O(n) copy) — tombol download bisa near-instant; tetap
  tampilkan state `rendering` singkat untuk feedback.

## Integrasi Site

| File | Perubahan |
|---|---|
| `app/(main)/tools/audio-cutter/page.tsx` | Server component + `pageMetadata.toolsAudioCutter` + Suspense + skeleton (copy pola `8d-audio/page.tsx`) |
| `lib/seo.ts` | tambah `toolsAudioCutter` metadata |
| `app/sitemap.ts` | `{ path: "/tools/audio-cutter", priority: 0.7 }` |
| `components/global/Menu.tsx` | item baru kategori contentCreator, ikon `Scissors` (lucide) |
| `lib/i18n/id.ts` `en.ts` `jp.ts` | section `toolsAudioCutter` — semua teks UI + FAQ |
| `components/tools/_shared/TransportBar.tsx` | prop `showSeek?: boolean` (default `true`) |

### Konten SEO (server-rendered, `ToolSeo`)

- H1 + deskripsi singkat
- "Cara pakai" 3 langkah
- FAQ: format & limit file, output WAV, privasi (file tidak diupload),
  beda dengan editor audio (cutter = potong, bukan efek)
- Internal link ke `/tools/slowed-reverb` & `/tools/8d-audio`
  ("potong dulu, baru kasih efek")

## Batasan & Risiko

- **Generation loss**: input MP3/AAC di-decode ke PCM lalu di-encode
  WAV PCM16 → re-encode lossless tapi sumber sudah lossy. Tidak ada
  masalah kualitas tambahan yang berarti; komunikasikan jujur di FAQ.
- **Memory**: `AudioBuffer` ≈ durasi × sampleRate × 4B × channel.
  Lagu 6 mnt stereo 44.1kHz ≈ 127MB Float32 — plus peaks array.
  Batas 100MB file upload sudah menjaga ini; peringatan > 6 mnt wajib.
  Tanpa OfflineAudioContext, tidak ada dobel buffer seperti tool lain.
- **Waveform performa**: peaks harus di-precompute (min/max per bucket,
  mis. per 512–2048 sample) saat load — jangan hitung per-pixel saat
  drag. Zoom tinggi butuh bucket lebih rapat; precompute multi-level
  atau hitung ulang per viewport dengan chunking.
- **Touch**: handle drag harus pakai pointer events (bukan mouse-only)
  + `touch-action: none` pada canvas agar scroll halaman tidak
  bentrok dengan drag di mobile.
- **Presisi waktu**: input `mm:ss.mmm` dan keyboard nudge menyelamatkan
  user yang butuh sample-exact tanpa zoom ekstrem.
- **Safari**: `decodeAudioData` callback-style sudah dihandle
  `decodeAudioData` di `engine.ts`; `AudioBufferSourceNode` + loop
  didukung universal.
- **Konversi mono**: file mono → `getChannelData(0)` saja; peaks pakai
  channel yang ada. `encodeWavPcm16` sudah handle mono→stereo
  duplicate.
- **Konten demo**: jangan pakai lagu berhak cipta (kebijakan AdSense).

## Urutan Implementasi

1. `lib/audio/cutter.ts` — `sliceBuffer(buffer, startSec, endSec)`,
   `computePeaks(buffer, samplesPerBucket)`, `formatTime`/`parseTime`
2. `WaveformEditor.tsx` — canvas render peaks + dim region + handles +
   cursor + zoom + pointer events
3. `RegionControls.tsx` — input waktu numerik, loop toggle, zoom control
4. `CutterTool.tsx` — orchestrator: upload → decode → state selection →
   preview engine (BufferSourceNode) → export WAV
5. `TransportBar` — tambah `showSeek` opsional
6. `app/(main)/tools/audio-cutter/page.tsx` + `ToolSeo`
7. i18n dictionaries (id → en → jp)
8. `lib/seo.ts`, `sitemap.ts`, `Menu.tsx`
9. Verifikasi: `npm run lint`, `npm run build`, uji manual
   upload→select→loop preview→export di Chrome + Safari + mobile

## Di Luar Scope

- **Multi-region cut** (potong banyak segmen, gabung, atau hapus
  bagian tengah) — fase 2, butuh list segmen + merge buffer
- **MP3/M4A/OGG export** — fase 2 (`lamejs` worker atau MediaRecorder)
- **Fade in/out, crossfade antar-segmen** — fase 2 (gain ramp saat
  slicing)
- **Deteksi silence/beat** untuk auto-suggest cut point — fase 2
- **Trim video** — tool terpisah (butuh WebCodecs)
- **Save/load cut points** lintas session

## Checklist Konten Pasca-Implementasi

- [ ] Tool tayang di `/tools/audio-cutter`
- [ ] Minimal 1 artikel panduan memotong audio/memotong intro-outro
      lagu di `/articles` (format `.md` + `.body.html` — lihat
      `docs/articles/`)
- [ ] `relatedTool` artikel mengarah ke tool baru
- [ ] Tidak ada konten berhak cipta di halaman tool
