<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : slowed-reverb-preview-equals-export
  Title      : Kenapa Preview Slowed + Reverb Sama Persis dengan File Download
  Excerpt    : Slowed + Reverb merender pitch/tempo dengan SoundTouch, FX dengan OfflineAudioContext, lalu encode WAV — satu objek settings, nol drift antara yang Anda dengar dan yang Anda dapat.
  Category   : tutorial
  Tags       : web-audio, javascript, audio, soundtouch, offline-rendering, tutorial
  Related    : relatedTool = "slowed-reverb"; relatedProjectSlug opsional
  SEO title  : Kenapa Preview Slowed + Reverb = Export (Render Pipeline Dijelaskan)
  SEO desc   : Bagaimana tool Slowed + Reverb menjaga preview dan export tetap identik — pitch SoundTouch, chain Web Audio bersama, render OfflineAudioContext, dan encode WAV.
-->

Di [Slowed + Reverb](/tools/slowed-reverb), audio yang Anda dengar saat menggeser slider adalah hasil yang **persis sama** dengan file `.wav` yang ter-download. Kedengarannya sepele — padahal sebenarnya sulit, karena preview dan export berjalan lewat **dua code path yang sepenuhnya berbeda**. Artikel ini menjelaskan bagaimana tool menjaga keduanya tetap identik.

## Masalah Inti: Pitch Bukan Node Web Audio

Effect chain (EQ → dry/wet reverb → master) adalah Web Audio API biasa — bisa berjalan identik di `AudioContext` maupun `OfflineAudioContext`. Tapi jantung efek "slowed" — pitch shift + perubahan tempo — tidak punya node native di Web Audio. Tidak bisa pakai `playbackRate` (itu mengubah pitch *dan* kecepatan sekaligus — justru kebalikannya) atau `detune` saja.

Jadi tool ini memakai **SoundTouch** — library open-source untuk time-stretch/pitch-shift (`soundtouchjs`). SoundTouch adalah DSP murni berbasis CPU: ia tidak tahu apa-apa soal `AudioContext` atau speaker. Ia hanya mentransformasi buffer sample.

Itu menciptakan pertanyaan arsitektur yang menarik: bagaimana menjalankan SoundTouch secara real-time untuk preview *dan* offline untuk export, tanpa keduanya terdengar berbeda?

## Satu Algoritma, Dua Driver

SoundTouch-nya sendiri dipakai bersama — class `SoundTouch`/`PitchShifter` yang sama dari `soundtouchjs`. Yang berbeda adalah driver di sekitarnya:

```
Preview: PitchShifter mengalirkan chunk 2048-frame lewat ScriptProcessorNode
         → output masuk effect chain live → speaker

Export : processPitchTempo() memberi makan seluruh buffer per 8192-frame,
         menguras buffer internal SoundTouch sampai kosong → AudioBuffer baru
```

Kedua path menghitung dua angka yang sama:

```ts
st.pitch = pitchRatioFor(settings); // speed × 2^(semitones/12) — atau hanya semitone jika preservePitch
st.tempo = settings.speed;          // durasi output = input / speed
```

`pitchRatioFor` ada di satu tempat (`lib/audio/pitch.ts`) dan dipakai oleh **kedua** shifter preview maupun renderer offline. Saat `preservePitch` mati — default untuk suara slowed — rasio pitch sama dengan `speed × rasio semitone`, dan itulah kenapa memperlambat lagu juga menurunkan pitch-nya. Perilaku itu adalah setting, bukan kebetulan, dan kedua path menaatinya secara identik.

## Setelah Pitch: Satu Chain, Dua Konteks

Setelah pitch/tempo selesai, preview dan export bertemu di builder effect chain yang **sama**:

```ts
buildEffectChain(ctx: BaseAudioContext, eq, reverb, masterVolume)
```

Bertipe `BaseAudioContext`, jadi `AudioContext` (preview) dan `OfflineAudioContext` (export) membangun topologi yang identik:

```
source → EQ (lowshelf 200Hz / peaking 1kHz / highshelf 4kHz)
       → dry gain ──────────────────────────┐
       → preDelay → ConvolverNode → wet gain ─┤→ masterGain → destination
```

Ini pola yang sama dengan artikel kami sebelumnya tentang [kenapa preview sama dengan export](/articles/why-preview-equals-export) — satu builder, dua konteks, tanpa logika duplikat.

## Pipeline Export, Tahap demi Tahap

`renderToWav()` (`lib/audio/render.ts`) menjalankan tiga tahap, dan progress bar yang Anda lihat diberi bobot mengikuti tahap-tahap itu (60% pitch / 30% FX / 10% encode):

**Tahap 1 — pitch/tempo (`processPitchTempo`).** SoundTouch memproses buffer per 8.192-frame, yield ke event loop tiap beberapa chunk agar UI tetap responsif. Setelah input habis, ia menguras buffer overlap internal SoundTouch — di sanalah tail audio hasil pitch-shift berada — lalu trim ke panjang output yang tepat.

**Tahap 2 — FX (`OfflineAudioContext`).** `OfflineAudioContext` baru dibuat dengan durasi dan sample rate buffer hasil proses. `buildEffectChain` dipanggil padanya — `getImpulse` men-decode/meng-generate impulse response preset *di dalam konteks offline*. Buffer source memutar audio, `startRendering()` me-resolve `AudioBuffer` hasil. Karena offline, tidak ada batas real-time: lagu 4 menit dirender secepat CPU sanggup.

**Tahap 3 — encode (`encodeWavPcm16`).** Data channel diekstrak dan ditulis sebagai WAV PCM 16-bit. WAV, bukan MP3 — lossless, tanpa latensi encoder, dan ukuran file jujur mencerminkan kualitas audio.

## Detail yang Menjaga Determinisme

Builder yang dipakai bersama saja belum cukup. Tiga detail ini yang penting secara spesifik di sini:

### 1. `masterGain` hanya untuk preview

`buildEffectChain` menerima parameter `masterVolume`. Preview meneruskan volume monitor Anda; export memanggilnya dengan default `1.0`. Slider volume mengatur apa yang Anda *dengar*, tidak pernah apa yang Anda *download*.

### 2. Impulse response di-cache, bukan di-regenerate

IR yang di-generate memakai `Math.random()`. `getImpulse` meng-cache `Promise<AudioBuffer>` per preset dalam `Map` — preview dan export menerima buffer IR yang *sama*. Kalau di-generate ulang saat export, tail reverb akan terdengar berbeda dari yang Anda dengar.

### 3. Settings pitch adalah data, bukan node state

Speed, semitone, dan preservePitch adalah nilai polos yang di-inject ke SoundTouch di awal tiap run. Tidak ada state tersembunyi di dalam shifter yang bisa drift antara preview dan export.

## Trade-off yang Jujur

- **Pitch adalah tahap paling lambat.** SoundTouch adalah JS single-threaded — makanya ia mendapat bobot 60% progress, dan kenapa track yang sangat panjang butuh waktu untuk export.
- **Memory.** Export menyimpan buffer sumber, buffer hasil pitch, dan buffer render offline secara bersamaan. Inilah alasan ada limit upload.
- **Streaming vs batch bisa beda tipis.** State machine SoundTouch memproses chunk secara identik di kedua path, tapi output `PitchShifter` real-time lewat `ScriptProcessorNode` ber-buffer 2048-frame sementara export memakai chunk 8192-frame. Dalam praktik matematika DSP-nya sama; kalau mau verifikasi bit-exact, render lalu bandingkan waveform — tahap FX akan cocok persis.

## Coba Sendiri

Buka [Slowed + Reverb](/tools/slowed-reverb), pilih lagu, atur preset seperti **Elve Den** dengan speed sekitar 0.85, export, lalu A/B-kan hasil download dengan preview-nya. Bedanya seharusnya nol — itulah kontraknya.
