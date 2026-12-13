<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : slowed-reverb-preview-engine
  Title      : Di Balik Mesin Preview Slowed + Reverb: SoundTouch Real-Time di Browser
  Excerpt    : Cara kerja preview live — PitchShifter streaming di atas ScriptProcessorNode, trik connect/disconnect untuk play/pause, update parameter in-place, dan IR reverb hasil generate.
  Category   : tutorial
  Tags       : web-audio, javascript, audio, soundtouch, real-time, tutorial
  Related    : relatedTool = "slowed-reverb"; relatedProjectSlug opsional
  SEO title  : Cara Kerja Mesin Preview Real-Time Slowed + Reverb
  SEO desc   : Bedah teknis preview Slowed + Reverb: pitch/tempo SoundTouch streaming, trik connect/disconnect untuk transport, update FX in-place, dan impulse response prosedural.
-->

Di artikel sebelumnya kami membahas [sisi export](/articles/slowed-reverb-preview-equals-export): SoundTouch per-chunk, `OfflineAudioContext`, encode WAV. Tapi preview adalah binatang yang berbeda — ia harus terdengar sama sambil berjalan **live**, merespons slider dalam hitungan milidetik. Artikel ini tentang mesin itu.

## Tantangannya: Pitch Shift Real-Time

Untuk export, SoundTouch mendapat seluruh file dan memprosesnya per chunk 8.192-frame. Untuk preview, tidak ada momen "seluruh file" — audio harus mengalir terus-menerus, 2.048 frame sekaligus, cukup cepat untuk mengikuti playback.

Web Audio API tidak punya node pitch-shift, jadi tool ini memakai class **`PitchShifter`** dari `soundtouchjs` — yang membungkus SoundTouch di sekitar `ScriptProcessorNode`. Setiap kuantum audio (2048 frame ≈ 46ms pada 44.1kHz), script processor memberi makan sample ke SoundTouch dan mengeluarkan output yang sudah di-pitch/tempo-shift.

```ts
const shifter = new PitchShifter(ctx, buffer, 2048, onEnded);
shifter.pitch = pitchRatioFor(settings);
shifter.tempo = settings.speed;
```

Matematika `pitchRatioFor`-nya sama dengan export — jadi karakter yang Anda dengar adalah karakter yang Anda dapat.

## Trik Play/Pause: Connect dan Disconnect

`ScriptProcessorNode` itu tidak biasa: callback-nya hanya berjalan **selama node tersambung ke graph output**. Itu memungkinkan trik murah untuk transport control:

- **Play** → `shifter.node.connect(chain.input)` — processor bangun, SoundTouch mengalir.
- **Pause** → `shifter.node.disconnect(chain.input)` — processor diam. State internal SoundTouch tersimpan, jadi playback lanjut persis dari posisi berhenti — tanpa restart, tanpa click.

Tidak ada logika "pause" terpisah, tidak ada bookkeeping buffer. State koneksi *adalah* state transport.

## Slider yang Tidak Me-rebuild Apa pun

Menggerakkan slider di tengah playback tidak boleh mengganggu audio. Dua mekanisme yang menanganinya:

**Pitch/tempo** — `setPitchTempo` hanya menulis `shifter.pitch`/`shifter.tempo`. SoundTouch menerapkan nilai baru di chunk berikutnya. Tidak ada node yang disentuh.

**EQ / wet / volume** — `updateEffectParams` memanggil `setTargetAtTime` (transisi 20ms) pada `AudioParam` yang sudah ada:

```ts
chain.filters.low.gain.setTargetAtTime(eq.low, t, 0.02);
chain.wetGain.gain.setTargetAtTime(wet * 1.1, t, 0.02);
```

Topologi graph tidak pernah berubah — node yang sama, koneksi yang sama, hanya nilai parameter yang meluncur. Makanya geseran slider terdengar mulus, bukan klik.

## Saat Struktur *Memang* Berubah: Ganti Preset

Satu-satunya kasus yang butuh rebuild adalah ganti preset reverb — tiap preset butuh impulse response-nya sendiri di `ConvolverNode`. `setReverbPreset` membangun chain baru, lalu **memindahkan koneksi shifter** ke input baru dan memutus chain lama. Kalau audio sedang playing, ia terus jalan selama perpindahan.

## Reverb Generate: IR dari Matematika Murni

Tanpa file IR — `generateImpulse` mensintesis impulse response stereo secara prosedural:

1. **Noise stereo ter-dekorrelasi** — kiri/kanan independen supaya reverb terasa lebar
2. **Decay eksponensial** — `exp(-6.9078·t/decay)` memberi −60dB di akhir tail
3. **One-pole lowpass yang berubah seiring waktu** — cutoff mulai sampai 18kHz lalu *turun* sepanjang tail, meniru absorpsi frekuensi tinggi material ruangan (itulah parameter `damping`)
4. **Normalisasi peak ke 0.9** — level wet konsisten antar preset

Preset hanyalah triple `{decay, damping, preDelay}` — "Elve Den" decay 2.6 detik, "Church" 5.5 detik. Beberapa preset **me-mix** IR: `elve-cloakroom` menjumlahkan impulse Elve Den dan Cloakroom dengan bobot 50/50, lalu dinormalisasi. Kalau preset menunjuk file `.wav` IR asli yang gagal dimuat, ia diam-diam fallback ke generate — dan setiap hasil di-cache per preset dalam `Map`, jadi preview dan export memakai buffer yang persis sama.

## Detail Tidak Menarik yang Penting

- **iOS Safari** mewajibkan `AudioContext.resume()` di dalam user gesture — `play()` memanggilnya sebelum connect, dan connect terjadi setelah promise resume settle supaya tidak ada audio yang ter-drop.
- **Seek** memakai setter `percentagePlayed` SoundTouch. Setelah lagu habis, shifter berada di akhir stream internalnya — seek atau replay me-rebuild-nya dari buffer dulu.
- **`masterGain` hanya untuk preview** — slider volume Anda mengatur kekerasan monitor; export selalu merender dengan gain unity.
- **Sumber mono** di-upmix ke stereo untuk buffer interleaved shifter; effect chain menangani sisanya.

## Trade-off yang Jujur

`ScriptProcessorNode` sudah deprecated sebagai pengganti `AudioWorkletNode` — migrasinya direncanakan tapi tidak trivial, karena `PitchShifter` dari `soundtouchjs` dibangun di atas API script processor. Latensinya ~46ms per kuantum plus lookahead SoundTouch sendiri — tidak masalah untuk monitoring, tidak relevan untuk export. Dan SoundTouch adalah phase vocoder: bagus untuk estetika slowed, belum cukup transparan untuk critical listening.

## Penutup

Mesin preview ini adalah akrobat: DSP streaming, hack lifecycle graph, randomness yang di-cache, dan audio yang digate gesture — semua supaya apa yang Anda dengar saat mengutak-atik slider *adalah* yang ter-download. Coba di [Slowed + Reverb](/tools/slowed-reverb): masukkan lagu, mainkan slider speed, dan pindah-pindah antara **Elve Den** dan **Basement** saat lagu sedang jalan.
