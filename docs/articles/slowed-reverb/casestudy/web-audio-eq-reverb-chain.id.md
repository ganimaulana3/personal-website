<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : web-audio-eq-reverb-chain
  Title      : Membangun EQ 3-Band + Reverb Convolver di Web Audio (Tanpa Plugin)
  Excerpt    : Cara kerja tahap FX Slowed + Reverb — tiga BiquadFilterNode, send/return ConvolverNode paralel, impulse response hasil generate, dan update parameter in-place yang tidak pernah rebuild graph.
  Category   : case-study
  Tags       : web-audio, javascript, audio, eq, reverb, convolver, biquad, tutorial
  Related    : relatedTool = "slowed-reverb"; relatedProjectSlug opsional
  SEO title  : EQ 3-Band + Reverb Convolver di Web Audio — Deep-Dive Implementasi
  SEO desc   : Cara Slowed + Reverb membangun tahap EQ dan reverb dengan Web Audio murni — EQ BiquadFilterNode, ConvolverNode dry/wet paralel, impulse response prosedural, dan update parameter bebas click.
-->

Setelah SoundTouch menyelesaikan kerja pitch/tempo-nya, audio mengalir ke tahap FX — EQ dan reverb. Tahap ini adalah studi tentang berbuat banyak dengan sangat sedikit node: **tiga biquad filter, satu delay, satu convolver, tiga gain**. Begini cara `buildEffectChain` (`lib/audio/graph.ts`) menyusunnya, dan kenapa setiap pilihan itu disengaja.

## EQ-nya: Tiga Biquad, Penempatan yang Hati-hati

EQ "3-band" kedengarannya sederhana tapi pilihan node-nya penting. Chain-nya adalah tiga `BiquadFilterNode` berurutan:

```ts
const eqLow  = ctx.createBiquadFilter();  // lowshelf, 200 Hz
eqLow.frequency.value = 200;
eqLow.gain.value = eq.low;                // ±12 dB

const eqMid  = ctx.createBiquadFilter();  // peaking, 1 kHz
eqMid.frequency.value = 1000;
eqMid.Q.value = 0.9;
eqMid.gain.value = eq.mid;

const eqHigh = ctx.createBiquadFilter();  // highshelf, 4 kHz
eqHigh.frequency.value = 4000;
eqHigh.gain.value = eq.high;
```

Kenapa frekuensi ini? Mereka memetakan anchor perseptual: **200 Hz** adalah wilayah mud dan warmth ("boom"-nya track slowed), **1 kHz** adalah region presence/vokal, dan **4 kHz** adalah air dan hiss. Shelf untuk low/high memberi shaping tonal yang lebar tanpa resonansi phasey; mid memakai peaking filter `Q = 0.9` yang lebar sehingga berperilaku seperti kontrol presence yang lembut, bukan notch bedah.

Tiga node. Tanpa preamp, tanpa spectrum analyzer, tanpa oversampling — untuk EQ lembut ±12 dB, itu sudah cukup.

## Reverb-nya: Satu ConvolverNode, Satu Impuls

Reverb di Web Audio adalah `ConvolverNode` — konvolusi di domain frekuensi, yang secara matematis berarti "memainkan impulse response". Beri dia rekaman ruangan asli dan Anda mendapat ruangan itu. Beri dia IR sintetis dan Anda mendapat ruang sintetis.

Topologinya adalah **send/return paralel**, bukan serial:

```
EQ out ──→ dryGain ──────────────→ masterGain → destination
       └──→ preDelay → convolver → wetGain ──↗
```

Paralel itu penting: sinyal dry tetap utuh, dan jalur wet *menambah* ruang di atasnya. Reverb serial akan mencuci habis sinyal asli — paralel menjaga transient tetap utuh sementara tail mekar di belakangnya.

Dua detail di jalur wet:

- **`preDelay` (`DelayNode`, maks 0,5s)** — beberapa milidetik keheningan sebelum pantulan pertama. Ruangan asli punya itu; tanpanya reverb mengaburkan sinyal dry dan terdengar tidak natural. Preset memakai 5–40ms.
- **Gain dry/wet yang tidak pernah nol** — `dryGain = 1 − wet × 0.5`, `wetGain = wet × 1.1`. Bahkan di wet maksimum, dry masih menyisakan 50% — suara slowed butuh body dry di bawah cucian reverb. Faktor ×1.1 pada wet mengompensasi kehilangan energi konvolusi agar preset terasa konsisten.

## Preset "None" Adalah Bypass, Bukan Nol

`preset.none` melewati `createConvolver` sepenuhnya — tanpa decode IR, tanpa biaya CPU konvolusi. Jalur wet tetap ada di graph tapi `wetGain` dipaksa 0 dan `dryGain` 1. Asuransi murah: sekalipun jalur wet tidak sengaja tersambung, ia menyumbang keheningan.

## IR dari Matematika, Bukan File

Tiap preset adalah triple `{decay, damping, preDelay}`. `generateImpulse` mensintesis IR stereo secara prosedural (detailnya di [artikel preview engine](/articles/slowed-reverb-preview-engine)): noise L/R yang dekorrelasi, decay eksponensial sampai −60dB, dan lowpass one-pole yang cutoff-nya *menurun* sepanjang tail — mensimulasikan cara ruangan asli menyerap frekuensi tinggi.

`getImpulse` menambah tiga perilaku yang layak dicatat:

- **Override file** — preset bisa menunjuk ke file IR `.wav` asli di `/public`; kalau fetch gagal ia diam-diam fallback ke generate.
- **Preset mix** — `elve-cloakroom` menjumlahkan IR Elve Den dan Cloakroom dengan bobot 50/50, lalu menormalkan ulang. Ruang kustom tanpa kode DSP baru.
- **Caching** — IR di-cache per preset dalam `Map` sebagai `Promise<AudioBuffer>`. IR hasil generate memakai `Math.random()`, jadi cache-lah yang menjamin tail reverb yang *sama* antara preview dan export.

## Slider Tanpa Click: `setTargetAtTime`

Menggeser slider EQ atau wet saat pemutaran berjalan tidak boleh zipper atau click. `updateEffectParams` tidak pernah menyentuh topologi — ia merampungkan tiap parameter dengan time constant 20ms:

```ts
chain.filters.low.gain.setTargetAtTime(eq.low, t, 0.02);
chain.filters.mid.gain.setTargetAtTime(eq.mid, t, 0.02);
chain.filters.high.gain.setTargetAtTime(eq.high, t, 0.02);
chain.dryGain.gain.setTargetAtTime(1 - wet * 0.5, t, 0.02);
chain.wetGain.gain.setTargetAtTime(wet * 1.1, t, 0.02);
chain.preDelay.delayTime.setTargetAtTime(preDelaySec, t, 0.02);
```

Node yang sama, koneksi yang sama — hanya nilai `AudioParam` yang meluncur. Itulah seluruh trik di balik slider yang mulus.

Satu-satunya operasi yang *benar-benar* rebuild adalah ganti preset, karena tiap preset memiliki buffer IR berbeda. `setReverbPreset` membangun chain baru dan memindahkan koneksi shifter — audio terus berbunyi selama swap (lihat [artikel preview engine](/articles/slowed-reverb-preview-engine) untuk mekanisme transfernya).

## Satu Builder, Dua Konteks

`buildEffectChain` diketik terhadap `BaseAudioContext`, bukan `AudioContext`. Artinya fungsi yang persis sama membangun graph untuk:

- **Preview** — `AudioContext` live → speaker
- **Export** — `OfflineAudioContext` → `AudioBuffer` hasil render → WAV

Node sama, parameter sama, cache IR sama. Inilah alasan arsitektural preview dan export tidak bisa drift — dibahas mendalam di [kenapa preview sama dengan export](/articles/why-preview-equals-export).

## Trade-off yang Jujur

- **Biaya ConvolverNode scales dengan panjang IR.** IR Church 5,5 detik mengonvolusikan tiap sample output terhadap ~240rb taps. Di track panjang ini tahap terberat kedua setelah SoundTouch — aman di desktop, terasa di HP kelas bawah.
- **Tail terpotong saat export.** `renderToWav` mengukur `OfflineAudioContext` persis sepanjang durasi hasil proses, jadi reverb yang berdering *melewati* nada terakhir terpotong di batas file. Untuk kebanyakan track tail meluruh natural sebelum akhir; di ending yang mendadak Anda mungkin mendengar tail terjepit. Perbaikan ke depan: beri padding render offline sebesar decay preset.
- **IR generate adalah aproksimasi.** Noise eksponensial + lowpass menurun meyakinkan untuk "hall gelap", tapi tidak bisa mereproduksi early reflection atau flutter echo ruangan asli. Itulah gunanya katup `irFile`.
- **EQ fixed-frequency.** Tiga band di 200Hz/1kHz/4kHz mencakup range berguna untuk tool ini, tapi tidak parametrik — Anda tidak bisa memindahkan puncak mid. Kesederhanaan yang disengaja; genre ini tidak butuh EQ bedah.

## Coba Sendiri

Buka [Slowed + Reverb](/tools/slowed-reverb), muat lagu, dan A/B **None** vs **Church** — perbedaan antara dry dan hall generate 5,5 detik adalah seluruh mesin reverb dalam satu klik. Lalu geser slider wet sambil memutar: ramp 20ms itulah kenapa ia terdengar seperti fader studio, bukan zipper.
