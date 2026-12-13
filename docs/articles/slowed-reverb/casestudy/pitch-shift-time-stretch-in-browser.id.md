<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : pitch-shift-time-stretch-in-browser
  Title      : Cara Kerja Pitch Shift & Time-Stretch di Browser (Deep-Dive SoundTouch)
  Excerpt    : Bedah SoundTouch di dalam Slowed + Reverb — WSOLA stretching, trik matematika rate/tempo, pemrosesan offline per-chunk, flush tail, dan kenapa artefaknya pas untuk estetika slowed.
  Category   : case-study
  Tags       : web-audio, javascript, audio, soundtouch, dsp, pitch-shift, time-stretch, tutorial
  Related    : relatedTool = "slowed-reverb"; relatedProjectSlug opsional
  SEO title  : Cara Kerja Pitch Shift & Time-Stretch di Browser — Deep-Dive SoundTouch
  SEO desc   : Cara Slowed + Reverb melakukan pitch shift dan time-stretch di browser — internal WSOLA SoundTouch, matematika rasio tempo/pitch, pemrosesan per-chunk, dan trade-off yang jujur.
-->

Di artikel sebelumnya kami membahas [preview engine](/articles/slowed-reverb-preview-engine) dan [pipeline render lengkap](/articles/slowed-reverb-preview-equals-export). Artikel ini zoom sampai ke inti: **apa yang sebenarnya terjadi di dalam pitch shifter?** Suara slowed + reverb hidup atau mati di tahap ini, jadi layak dipahami dengan benar.

## Kenapa Browser Butuh Library Sama Sekali

Web Audio API memberi Anda `playbackRate` dan `detune` — dan itu saja. Keduanya tidak melakukan yang kita butuhkan:

- `playbackRate = 0.85` melakukan resampling: memperlambat *dan* menurunkan pitch hampir satu oktaf. Itu tape-stop, bukan slowed.
- `detune` menggeser pitch tapi durasi tetap.

Yang diinginkan slowed + reverb adalah **kontrol durasi dan pitch secara independen** — dan untuk suara khasnya, pitch *diturunkan dari* tempo (makin lambat = makin rendah). Kombinasi ini disebut **time-stretching dengan pitch transposition**, dan tidak ada node Web Audio native yang melakukannya. Jadi tool ini memakai **SoundTouch** (`soundtouchjs`), library DSP yang melakukan keduanya dalam JavaScript murni pada buffer sample mentah.

## Apa yang Sebenarnya Dilakukan SoundTouch

SoundTouch bukan sulap — ia dua algoritma yang bekerja sama:

**1. WSOLA time-stretching.** WSOLA (Waveform-Similarity Overlap-Add) bekerja dengan memotong sinyal menjadi grain-grain yang overlap, lalu mencari posisi grain di input yang *mirip* untuk ditaruh di tiap posisi output. Alih-alih overlap-add naif (yang mengaburkan transient dan terdengar phasey), WSOLA mencari alignment yang memaksimalkan kemiripan waveform — jadi drum tetap punchy bahkan di stretch ratio ekstrem.

**2. Rate transposition untuk pitch.** Pitch shifting diimplementasikan sebagai resampling plus koreksi WSOLA: percepat sinyal untuk menggeser pitch, lalu time-stretch kembali ke durasi target. Pitch dan durasi menjadi parameter yang bisa dikontrol independen.

Output-nya tidak sample-accurate seperti plugin studio — ada artefak (phase smear "berair" tipis pada sustain, transient yang melunak di setting ekstrem). Tapi perlu diingat: **artefak itu bagian dari estetika**. Slowed + reverb adalah genre lo-fi. Pendengar tidak menginginkan time-stretch yang transparan; mereka menginginkan karakter denoised, bawah air, sedikit smeared yang diberikan gratis oleh pemrosesan ala phase-vocoder.

## Trik Semantik: Satu Library, Dua Knob

SoundTouch mengekspos `pitch` dan `tempo` sebagai multiplier, tapi interaksinya halus. Secara internal:

```
durasi output = durasi input / tempo
pitch output  = parameter pitch (relatif terhadap input)
```

Untuk suara slowed Anda ingin durasi *lebih panjang* (tempo < 1 → `speed` 0.85) **dan** pitch *lebih rendah*. Kalau Anda set `pitch = 0.85` secara naif, pitch shift-nya benar — tapi estetika slowed sebenarnya ingin pitch mengikuti tempo, dan itulah yang dilakukan `preservePitch = false`:

```ts
export function pitchRatioFor(settings: PitchTempoSettings): number {
  const semi = semitoneRatio(settings.pitchSemitones);
  return settings.preservePitch ? semi : settings.speed * semi;
}
```

- `preservePitch = false` (default): `pitch = speed × 2^(semitones/12)`. Speed 0.85 tanpa offset semitone → rasio pitch 0.85, alias sekitar −2,7 semitone. Makin lambat, makin rendah. Itulah suara slowed.
- `preservePitch = true`: rasio pitch = rasio semitone saja — durasi berubah, pitch tetap. Berguna untuk perubahan tempo ala karaoke.
- `pitchSemitones` menambah offset independen di atasnya, ±12 semitone.

Satu baris matematika menentukan karakter seluruh efek — dan fungsi yang *sama* memberi makan preview shifter live maupun renderer offline, jadi yang Anda dengar adalah yang Anda dapat.

## Pemrosesan Per-Chunk: Memberi Makan Algoritma yang Rakus

SoundTouch tidak menerima file — ia menerima stream. `processPitchTempo` (`lib/audio/pitch.ts`) memberinya makan dalam chunk **8.192-frame** stereo interleaved:

```ts
const interleaved = new Float32Array(CHUNK_FRAMES * 2);
// ...deinterleave L/R ke interleaved[i*2 + c]...
st.inputBuffer.putSamples(interleaved, 0, n);
st.process();
drain(); // ambil semua output yang siap
```

Tiga detail membuat ini jalan di tab browser:

**Interleaving.** SoundTouch menginginkan L/R interleaved (`L0 R0 L1 R1 …`). Kode membangun buffer itu secara manual per chunk, meng-upmix sumber mono dengan menduplikasi channel 0.

**Draining.** `process()` tidak menjamin output per input — lookahead WSOLA membuat output tertinggal dari input. Setelah tiap chunk, `drain()` menguras `st.outputBuffer` sampai kosong ke `AudioBuffer` output.

**Yielding.** Setiap 8 chunk ia melakukan `await new Promise(r => setTimeout(r, 0))` — kalau tidak, lagu 4 menit akan membekukan tab. Callback progress (`onProgress`) itulah yang menggerakkan tahap "pitch" pada progress bar export.

## Masalah Tail: Kenapa Ada Flush Rounds

Saat input habis, SoundTouch masih menahan audio — jendela overlap WSOLA dan buffer rate-transposer berisi *akhir* lagu. Kalau Anda berhenti memberi makan, outro hilang.

Jadi setelah loop utama, kode masuk fase flush:

```ts
for (let i = 0; i < MAX_FLUSH_ROUNDS; i++) {
  st.process();
  const before = st.outputBuffer.frameCount;
  drain();
  if (before === 0) {
    emptyRounds++;
    if (emptyRounds >= 8) break;  // 8 ronde kosong beruntun = benar-benar selesai
  } else {
    emptyRounds = 0;
  }
}
```

Terus panggil `process()` tanpa input baru sampai output buffer kosong selama 8 ronde beruntun — itulah sinyal algoritma bahwa ia sudah kering. `MAX_FLUSH_ROUNDS` (20.000) adalah pengaman dari loop tak berujung yang patologis.

Terakhir, buffer output **di-trim ke panjang yang benar-benar tertulis** — estimasi alokasi di awal (`input / speed × 1,25 + 8192`) sengaja longgar karena underestimate berarti audio terpotong, dan memotong tail reverb itu tak bisa dimaafkan.

## Shortcut Netral

```ts
if (isNeutralPitchTempo(settings)) return source;
```

Speed 1.0, tanpa semitone, preservePitch mati → lewati SoundTouch sepenuhnya dan kembalikan buffer input. Optimasi gratis, sekaligus menjamin export "no-op" bit-identical dengan file upload.

## Trade-off yang Jujur

- **CPU-bound, single-threaded.** SoundTouch berjalan di main thread JS — itulah kenapa pitch mendapat bobot 60% progress export, dan kenapa track sangat panjang butuh waktu.
- **Memori.** Buffer sumber + chunk interleaved + buffer output + render OfflineAudioContext hidup bersamaan. Ini alasan utama uploader membatasi ukuran/durasi file.
- **Batas artefak.** WSOLA menangani stretch moderat dengan baik; speed 0.5 menghasilkan graininess yang terdengar. Range speed di UI sengaja dibatasi karena ini.
- **Bukan phase vocoder.** SoundTouch mempertahankan transient lebih baik daripada pendekatan phase-vocoder klasik, tapi tetap bisa mengaburkan mix yang sangat padat. Untuk genre slowed ini fitur, bukan bug.
- **Real-time vs offline berbagi matematika, bukan cadence.** Preview mengalirkan kuanta 2.048-frame lewat `ScriptProcessorNode`; export memakai chunk 8.192-frame. Algoritma dan parameter sama — lihat [kenapa preview sama dengan export](/articles/why-preview-equals-export) untuk bagaimana pipeline menjamin keduanya sepakat.

## Coba Sendiri

Buka [Slowed + Reverb](/tools/slowed-reverb), muat lagu, dan geser slider speed sambil memutar — Anda sedang mendengar output WSOLA SoundTouch secara live. Lalu export dan A/B hasil download-nya: tail "berair" dan transient yang melunak yang Anda dengar adalah signature algoritmanya, ter-bake ke dalam file.
