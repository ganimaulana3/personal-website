<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : how-i-built-client-side-audio-tool
  Title      : Cara Saya Membangun Audio Tool 100% Client-Side
  Excerpt    : Di balik Slowed + Reverb: Web Audio API, SoundTouch, generated impulse response, dan render offline — semua di browser, tanpa server.
  Category   : tutorial
  Tags       : web-audio, javascript, audio, tutorial
  Related    : relatedTool = "slowed-reverb"
  SEO title  : Cara Saya Membangun Audio Tool 100% Client-Side (Web Audio API)
  SEO desc   : Deep dive teknis di balik Slowed + Reverb — decode audio, pitch/tempo SoundTouch, convolver reverb, dan render WAV offline. Tanpa upload ke server.
-->

Membuat [Slowed + Reverb](/tools/slowed-reverb) terasa sederhana di mata pengguna: upload lagu, atur beberapa slider, download hasilnya. Tapi di balik UI itu ada pipeline audio yang cukup kompleks — dan semuanya berjalan di browser pengunjung, tanpa satu byte pun diunggah ke server.

Artikel ini catatan teknis tentang bagaimana tool tersebut dibangun, keputusan arsitektur yang saya ambil, dan trade-off yang harus dikorbankan demi privasi pengguna.

## Kenapa 100% Client-Side?

Dua alasan utama. Pertama, **privasi**: file musik adalah konten pribadi. Dengan pemrosesan lokal, file tidak pernah meninggalkan perangkat — tidak ada storage, tidak ada log, tidak ada yang bisa bocor. Kedua, **biaya**: decode + render audio itu CPU-intensive. Kalau dilakukan di server, setiap request memakan resource dan berpotensi mahal. Browser modern sudah punya Web Audio API yang cukup powerful untuk pekerjaan ini.

Konsekuensinya: semua harus muat di memori pengguna, dan saya harus menangani file besar dengan hati-hati.

## Decode & Playback

Titik masuknya sederhana: `decodeAudioData` mengubah file MP3/WAV/AAC/OGG menjadi `AudioBuffer` — representasi PCM mentah di memori.

```
const audioBuffer = await decodeAudioData(ctx, arrayBuffer);
```

Satu gotcha yang saya temui: Safari versi lama hanya mendukung `decodeAudioData` dengan callback, bukan Promise. Solusinya dibungkus agar support dua-duanya.

Untuk preview real-time, saya pakai `AudioContext` singleton dan `BufferSource` biasa. Parameter seperti speed dihubungkan langsung ke `playbackRate`.

## Esensi "Slowed": Pitch & Tempo

Ini bagian yang paling menarik. Efek "slowed" yang dicari pengguna *bukan* sekadar memperlambat audio — pitch ikut turun, menciptakan karakter dreamy yang khas. Secara teknis itu justru lebih mudah: `playbackRate` mengubah tempo *dan* pitch sekaligus, linked seperti kaset diperlambat.

Tapi ada kebutuhan lain: geser pitch ±12 semitone dan mode "preserve pitch" (tempo berubah, pitch tetap). Untuk itu saya pakai **SoundTouch** via library `soundtouchjs` — phase vocoder yang bisa memisahkan pitch dan tempo.

Semantik SoundTouch-nya agak tricky, jadi saya abstraksikan lewat satu fungsi rasio:

```
function semitoneRatio(semitones) {
  return Math.pow(2, semitones / 12);
}

// preservePitch=false → pitchRatio = speed × semitone
// jadi pitch turun mengikuti speed — itulah "slowed"
function pitchRatioFor(settings) {
  const semi = semitoneRatio(settings.pitchSemitones);
  return settings.preservePitch ? semi : settings.speed * semi;
}
```

Karena SoundTouch memproses frame-per-frame, file 4 menit butuh ribuan iterasi. Kalau dijalankan sinkron, UI freeze. Solusinya: proses **per-chunk 8192 frame**, dan setiap 8 chunk saya `await setTimeout(0)` untuk yield ke event loop — progress bar tetap mulus dan slider tetap responsif.

## Effect Chain: EQ + Reverb

Bagian kedua adalah graph node standar Web Audio. Desainnya sengaja dibuat **reusable**: fungsi `buildEffectChain` yang sama dipakai untuk preview (`AudioContext`) maupun export (`OfflineAudioContext`).

Struktur chain-nya:

```
source → EQ (3 filter berantai) → [dry gain] ──→ master → destination
                                  → [preDelay → convolver → wet gain] ──↗
```

Tiga hal teknis di sini:

- **EQ 3-band**: `lowshelf` di 200Hz, `peaking` di 1kHz (Q=0.9), dan `highshelf` di 4kHz — masing-masing ±12dB.
- **Parallel dry/wet**: dry dan wet berjalan paralel, bukan serial. Reverb tidak "menelan" sinyal asli — wet hanya menambah ruang.
- **Update in-place**: menggerakkan slider memanggil `setTargetAtTime` (waktu transisi 20ms) alih-alih rebuild graph — menghindari click/pop audio.

## Generated Impulse Response

Reverb di Web Audio diimplementasikan dengan `ConvolverNode` yang butuh *impulse response* (IR) — sampel "dengung" ruangan. Daripada meminta pengguna upload file IR, saya generate procedural:

1. White noise stereo (decorrelated kiri/kanan)
2. Dikalikan exponential decay — makin ke belakang tail makin pelan
3. Dilewatkan one-pole lowpass yang cutoff-nya *menurun* sepanjang tail — mensimulasikan absorpsi material ruangan (damping)
4. Dinormalisasi ke peak 0.9 agar level konsisten antar preset

Hasilnya preset reverb yang terdengar natural tanpa file eksternal sama sekali. Kalau suatu hari preset menunjuk file IR asli di `/public`, sistem otomatis fallback ke generated IR bila file tidak ada — dan hasil generate di-cache per preset.

## Dari Preview ke File: OfflineAudioContext

Saat pengguna klik download, preview tidak bisa dipakai — kita butuh render penuh. Di sinilah `OfflineAudioContext` bekerja: ia merender audio seolah-olah diputar, tapi tanpa output ke speaker dan tanpa batas waktu real-time.

Pipeline export-nya tiga tahap:

1. **Pitch/tempo** via SoundTouch (chunked, dengan progress)
2. **EQ + reverb** di `OfflineAudioContext` — chain yang sama dengan preview
3. **Encode WAV PCM 16-bit** manual — header WAV ditulis sendiri ke `Float32Array`, lalu dibungkus `Blob` untuk download

Saya memilih WAV daripada MP3 karena encode MP3 butuh encoder tambahan; WAV PCM sudah cukup dan kualitasnya lossless.

## Tantangan & Trade-off

Beberapa hal yang tidak terlihat di UI:

- **Memory**: file 100MB ter-decode menjadi PCM mentah bisa memakan ratusan MB RAM. Makanya ada batas ukuran upload dan peringatan untuk file panjang.
- **Durasi render**: lagu 5 menit butuh waktu render proporsional — makanya ada progress indicator per tahap (pitch → fx → encode).
- **Kompatibilitas**: `OfflineAudioContext`, `ConvolverNode`, dan `decodeAudioData` modern didukung semua browser utama, tapi Safari tetap perlu penanganan khusus.
- **Kualitas vs kecepatan**: SoundTouch adalah jalan tengah — lebih baik dari `playbackRate` polos untuk preserve pitch, tapi bukan standar studio. Untuk tool gratis di browser, trade-off ini masuk akal.

## Penutup

Seluruh tool ini — uploader, preview, effect chain, generated reverb, sampai encoder WAV — berjalan di satu halaman tanpa backend. Tidak ada upload, tidak ada antrean, tidak ada biaya server per render.

Kalau Anda penasaran rasakan sendiri, coba langsung di [Slowed + Reverb](/tools/slowed-reverb) — upload lagu favoritmu dan rasakan bedanya efek slowed yang diproses sepenuhnya di perangkatmu.
