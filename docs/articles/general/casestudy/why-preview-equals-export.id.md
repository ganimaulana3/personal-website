<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : why-preview-equals-export
  Title      : Kenapa Preview = Export: Satu Audio Graph untuk Dua Konteks
  Excerpt    : Bagaimana Slowed + Reverb dan 8D Audio memakai chain audio yang sama untuk preview real-time dan render offline — dan mengapa itu kunci hasil yang bisa dipercaya.
  Category   : tutorial
  Tags       : web-audio, javascript, audio, architecture, tutorial
  Related    : relatedTool = "slowed-reverb"; relatedProjectSlug opsional
  SEO title  : Kenapa Preview = Export: Satu Audio Graph untuk Dua Konteks (Web Audio)
  SEO desc   : Teknik membangun satu effect chain Web Audio yang dipakai bersama oleh AudioContext (preview) dan OfflineAudioContext (export) — determinisme, update in-place, dan trade-off-nya.
-->

Di [Slowed + Reverb](/tools/slowed-reverb) dan [8D Audio Converter](/tools/8d-audio), apa yang Anda dengar di preview adalah **persis** apa yang Anda download. Tidak ada "versi preview" dan "versi export" yang berbeda — satu graph audio, dua konteks.

Ini bukan kebetulan. Ini keputusan arsitektur yang disengaja, dan artikel ini menjelaskan mengapa — plus detail implementasinya.

## Masalahnya: Dua Konteks, Satu Suara

Web Audio API punya dua konteks utama:

- **`AudioContext`** — real-time, output ke speaker. Dipakai untuk preview.
- **`OfflineAudioContext`** — merender audio seolah diputar, tapi tanpa speaker dan tanpa batas waktu real-time. Dipakai untuk export.

Keduanya punya API node yang sama (`createGain`, `createConvolver`, `createBiquadFilter`, dst), tapi **instance-nya tidak bisa saling tukar** — node yang dibuat di satu konteks tidak bisa disambung ke konteks lain.

Jadi pertanyaannya: bagaimana membangun effect chain yang identik di dua konteks berbeda, tanpa menulis graph dua kali?

## Jawabannya: Tulis Sekali, terhadap `BaseAudioContext`

Kedua konteks adalah subclass dari **`BaseAudioContext`** — class parent yang menyediakan semua factory method (`createGain`, `createBiquadFilter`, `createConvolver`, `createPanner`, `destination`).

Solusinya sederhana: fungsi pembangun chain ditulis dengan signature:

```ts
async function buildEffectChain(
  ctx: BaseAudioContext,   // bukan AudioContext!
  eq: EqSettings,
  reverb: ReverbSettings,
  masterVolume = 1
): Promise<EffectChain>
```

Karena parameter bertipe `BaseAudioContext`, fungsi yang sama bisa dipanggil dengan `AudioContext` (preview) maupun `OfflineAudioContext` (export). Yang berubah hanya instance konteksnya — topologi node, urutan koneksi, dan nilai parameter identik.

```
Preview: buildEffectChain(audioCtx, ...)      → connect ke destination, main ke speaker
Export : buildEffectChain(offlineCtx, ...)    → startRendering() → encode WAV
```

## Kenapa Ini Penting: Trust

Bayangkan skenario sebaliknya — preview pakai satu implementasi, export pakai implementasi lain. Setiap perbedaan kecil (urutan node, default parameter, timing) menghasilkan file yang terdengar *hampir* sama. Hampir — tapi tidak sama. Pengguna yang jeli akan mendengar bedanya, dan kepercayaan pada tool runtuh.

Dengan satu builder:

- **Satu sumber kebenaran.** Kalau reverb chain diubah, preview dan export berubah bersamaan.
- **Bug lebih mudah ditemukan.** Perilaku aneh di export bisa direproduksi di preview.
- **Testing lebih mudah.** Yang diuji di browser adalah yang dirender.

## Detail yang Membuatnya Benar-Benar Identik

Menulis terhadap `BaseAudioContext` adalah syarat perlu, tapi belum cukup. Beberapa detail lain yang menjaga determinisme:

### 1. Parameter dinormalisasi di luar graph

Semua nilai (EQ dB, wet 0–1, preDelay detik, posisi orbit) disimpan sebagai settings polos — bukan node state. Saat rebuild, settings yang sama di-inject ulang. Tidak ada "state tersembunyi" di node yang bisa drift antara preview dan export.

### 2. Impulse response di-cache, bukan di-regenerate

Generated IR memakai `Math.random()` — kalau di-generate ulang saat export, tail reverb akan **berbeda** dari preview. Solusinya: `getImpulse` meng-cache `Promise<AudioBuffer>` per preset dalam `Map`. Preview dan export mendapat buffer IR yang sama persis.

### 3. Kurva orbit pre-generated, bukan live-computed

Untuk tool 8D, jalur orbit dihitung sekali sebagai `Float32Array` (60 titik/detik) dari seeded RNG. Preview dan export memakai array yang sama — bukan menghitung ulang dengan randomness baru.

### 4. Update in-place, bukan rebuild sembarangan

Saat user menggerakkan slider, chain tidak di-rebuild — parameter di-update via `setTargetAtTime` (transisi 20ms). Ini mencegah click/pop audio, tapi juga menjaga graph tetap stabil: node yang sama, koneksi yang sama, hanya nilai `AudioParam` yang berubah.

```ts
chain.filters.low.gain.setTargetAtTime(eq.low, t, 0.02);
chain.wetGain.gain.setTargetAtTime(wet * 1.1, t, 0.02);
```

### 5. Rebuild hanya saat struktur berubah

Chain hanya di-rebuild saat topologi berubah — misalnya ganti mode binaural ↔ speaker, atau ganti preset reverb yang butuh IR baru. Parameter non-struktural (EQ, wet, volume) selalu update in-place.

## OfflineAudioContext: Render yang Bisa Diprediksi

`OfflineAudioContext` berbeda dari `AudioContext` dalam satu hal penting: ia **tidak real-time**. `startRendering()` memproses seluruh buffer secepat CPU memungkinkan, lalu resolve dengan `AudioBuffer` hasil.

Konsekuensinya untuk arsitektur:

- **Automation harus pre-scheduled.** Tidak ada "nanti diupdate" — semua `setValueCurveAtTime`, `setTargetAtTime` harus dijadwalkan sebelum `startRendering()` dipanggil.
- **Tidak ada interaksi user selama render.** Export adalah one-shot: bangun chain → schedule semua → render → encode.
- **Progress tetap bisa dilaporkan.** Untuk tahap CPU-heavy sebelum render (mis. SoundTouch pitch), progress di-track manual per-chunk.

Inilah kenapa kurva orbit dan IR harus pre-generated: `OfflineAudioContext` tidak punya "user" untuk menunggu — semuanya harus sudah benar sebelum render dimulai.

## Batasannya (Jujur)

Pendekatan "satu graph dua konteks" punya trade-off:

- **Memory.** `OfflineAudioContext` mengalokasikan buffer sebesar durasi audio penuh. Lagu 6 menit stereo 44.1kHz ≈ 60MB per channel float — plus buffer sumber dan hasil render. Makanya ada limit upload dan peringatan durasi.
- **Waktu render proporsional dengan durasi.** Tidak seperti preview yang real-time, export butuh waktu komputasi penuh — makanya ada progress indicator per tahap.
- **Tidak semua node identik.** `ConvolverNode` butuh IR buffer yang valid di kedua konteks; `PannerNode` HRTF di `OfflineAudioContext` berperilaku sama tapi implementasi browser-specific (Safari bisa fallback `equalpower`).

## Pola yang Bisa Dipakai Ulang

Kalau Anda membangun audio tool serupa, pola ini bisa dicuri:

1. **Tulis builder chain terhadap `BaseAudioContext`.** Satu fungsi, dua konteks.
2. **Simpan settings sebagai data polos**, bukan node state.
3. **Cache semua yang random/generated** (IR, noise seed, kurva) — jangan regenerate untuk export.
4. **Bedakan parameter struktural vs non-struktural** — rebuild hanya yang perlu, update in-place sisanya.
5. **Pre-generate semua automation** sebelum `startRendering()`.

## Penutup

"Preview = export" bukan fitur — ini **kontrak**. Pengguna mempercayai bahwa yang mereka dengar adalah yang mereka dapatkan. Satu graph audio yang dipakai dua konteks adalah cara paling sederhana untuk menepati kontrak itu: tidak ada duplikasi logika, tidak ada perbedaan perilaku, tidak ada kejutan di file download.

Coba sendiri di [Slowed + Reverb](/tools/slowed-reverb) atau [8D Audio Converter](/tools/8d-audio) — atur sesuatu, dengarkan preview-nya, lalu download dan bandingkan. Bedanya nol.
