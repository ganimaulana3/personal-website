<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : how-i-built-8d-audio-tool
  Title      : Membangun 8D Audio di Browser: HRTF, Orbit Curves & Seeded Noise
  Excerpt    : Di balik 8D Audio Converter — PannerNode HRTF, generator kurva orbit deterministik, value noise untuk mode Drift, dan render offline yang identik dengan preview.
  Category   : tutorial
  Tags       : web-audio, javascript, audio, dsp, tutorial
  Related    : relatedTool = "8d-audio"
  SEO title  : Membangun 8D Audio di Browser: HRTF, Orbit Curves & Seeded Noise
  SEO desc   : Deep dive teknis di balik tool 8D audio — spatial audio HRTF, seeded value noise untuk gerakan organik, kurva Float32Array untuk AudioParam automation, dan OfflineAudioContext render.
-->

Membuat efek "8D audio" — suara yang mengorbit kepala pendengar — terdengar sederhana: putar file, suara muter terus. Tapi implementasinya menuntut jawaban atas pertanyaan yang tidak trivial: **bagaimana memindahkan sumber suara secara kontinu pada graph audio, dan bagaimana memastikan hasil export persis sama dengan yang didengar di preview?**

Ini catatan teknis di balik [8D Audio Converter](/tools/8d-audio): bagaimana saya memodelkan gerakan 3D, membuatnya deterministik lewat seeded noise, dan merendernya offline — semuanya di browser, tanpa server.

## Masalah Inti: Posisi yang Harus Continu, Bukan Bertahap

Web Audio API menyediakan `PannerNode` — node yang memposisikan sumber suara relatif terhadap listener. Untuk efek orbit, kita perlu mengubah `positionX/Y/Z`-nya **terus-menerus** seiring lagu diputar.

Dua jebakan langsung:

1. **Jangan pakai `setInterval`/`requestAnimationFrame` untuk update posisi.** Audio dirender di audio thread dengan timeline sendiri — update dari JS thread akan terdengar patah-patah.
2. **Jangan ikat fase orbit ke `AudioContext.currentTime`.** Kalau begitu, pause atau seek akan merusak posisi orbit.

Solusinya: **pre-generate seluruh jalur orbit sebagai kurva**, lalu inject ke `AudioParam` via `setValueCurveAtTime`. Browser yang menginterpolasi — sample demi sample — dengan timing yang akurat.

## Sistem Koordinat: Di Mana "Depan" Itu?

`PannerNode` bekerja dalam koordinat 3D dengan listener di pusat. Saya set listener sekali saat chain dibangun:

- Position: `(0, 0, 0)`
- Forward: `(0, 0, -1)` — sumbu Z negatif adalah "depan"
- Up: `(0, 1, 0)`

Sumber orbit dimodelkan pada **shell 3D di hemisphere atas**: `x = r·sin θ`, `z = -r·cos θ`, dan `y` konstan di atas telinga. Batasi `y > 0` dengan sengaja — sumber yang "masuk ke bawah kepala" terdengar aneh secara psychoacoustic.

```
theta  = (t / period) * 2π          // sudut azimuth, periode 4–30 detik
radius = width * MAX_ORBIT_RADIUS   // slider Width → radius shell
y      = height * MAX_ELEVATION     // slider Height → elevasi
```

Parameter `width` dan `height` sengaja dinormalisasi 0–1 lalu di-map ke meter, supaya range UI konsisten di semua mode.

## Seeded Noise: Mode Drift yang Tetap Reproducible

Orbit periodik mudah — tinggal sinus/cosinus. Tapi gerakan "mengembara" yang organik butuh noise smooth, dan noise random biasa tidak bisa direproduksi.

Di sinilah **seeded RNG** masuk. Saya pakai `mulberry32` — PRNG ~10 baris tanpa dependency:

```js
function mulberry32(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
```

Dari situ dibangun **2-oktaf value noise 1D**: noise di lattice integer di-interpolasi smoothstep, lalu dicampur dua skala frekuensi (noise detail + noise gerak besar) untuk azimuth dan elevasi. Hasilnya path yang smooth, tidak pernah berulang persis — tapi **deterministik terhadap seed**.

Kenapa deterministik itu penting? Karena preview dan export harus menghasilkan file yang sama persis dengan yang didengar pengguna. Seed disimpan di settings; tombol Randomize hanya mengganti seed → path baru, tetap konsisten.

## Kurva Float32Array untuk AudioParam

Begitu posisi `(x, y, z)` dihitung, langkah berikutnya adalah mengubahnya menjadi automation. Fungsi `buildOrbitCurves` menyampling posisi pada **60 titik/detik** sepanjang durasi lagu:

```js
const count = Math.ceil(duration * 60) + 1;
x[i] = pos.x; y[i] = pos.y; z[i] = pos.z; pan[i] = pos.pan;
```

Lagu 6 menit ≈ 21.600 titik per kurva — masih ringan di memori. Kurva ini di-inject via `setValueCurveAtTime`, yang menerima `Float32Array` — automation resmi Web Audio, bukan hack.

Sampling 60Hz cukup halus untuk gerakan orbit 4–30 detik per putaran, dan jauh lebih murah daripada kurva per-sample.

## Sinkron ke Lagu, Bukan ke Waktu

Detail yang paling sering terlewat: fase orbit dihitung dari **`songTime`** — posisi lagu — bukan waktu dinding `AudioContext`. Konsekuensinya:

- **Pause/seek tidak merusak orbit.** Seek dilakukan dengan *slicing curve*: hitung index offset `floor((offset/duration) × length)`, lalu `setValueCurveAtTime` hanya untuk sisa durasi dari titik itu.
- **Preview = export.** `OfflineAudioContext` menjalankan chain yang sama dengan kurva yang sama, dimulai dari `t=0` — tidak ada perbedaan timing sama sekali.

```
scheduleOrbit(chain, curves, startTime, songOffset)
// → slice kurva mulai index offset → setValueCurveAtTime(slice, startTime, remaining)
```

## Dua Mode Output: HRTF vs Stereo Pan

`PannerNode` punya `panningModel: "HRTF"` — Head-Related Transfer Function, yang memodelkan bagaimana telinga manusia menangkap perbedaan waktu dan frekuensi antar-telinga. Hasilnya benar-benar 3D: ada elevasi, ada kedalaman depan-belakang.

Masalahnya: HRTF **hanya akurat di headphone**. Di speaker terdengar datar atau aneh. Jadi ada mode kedua — `StereoPannerNode` — yang memproyeksikan posisi 3D menjadi pan kiri-kanan (`pan = x / MAX_RADIUS`).

Kuncinya: **satu generator kurva, dua konsumen**. Fungsi `spatialPositionAt` menghasilkan `{x, y, z, pan, theta}` sekaligus — mode binaural memakai `x/y/z`, mode speaker cukup `pan`. Ganti mode = rebuild chain node, kurva tidak perlu dihitung ulang.

Dua penyesuaian kecil yang penting di `buildSpatialChain`:

- `distanceModel: "inverse"` + `refDistance = 1` + **`rolloffFactor = 0`** — tanpa ini, loudness berubah saat radius orbit melebar/menyempit.
- Listener di-set eksplisit (position, forward, up vector) — karena default orientasi browser tidak dijamin konsisten, dan orientasi yang salah membuat orbit terdengar mirror.

## Reverb yang Ikut Bergerak

Detail yang membedakan hasil "8D" yang meyakinkan dari yang biasa: **reverb tap diletakkan setelah panner**, bukan sebelum.

```
source → EQ → Panner(HRTF) ──→ dryGain  ──────────→ master → destination
                        └──→ preDelay → Convolver → wetGain ──↗
```

Karena wet signal bercabang *setelah* node spasial, ekor reverb ikut bergerak mengikuti sumber — seolah ruangan ikut berputar. Kalau reverb di-tap sebelum panner, tail-nya akan diam di tengah dan efeknya jauh kurang imersif.

## Preview Engine yang Bisa Di-rebuild

`SpatialPreviewEngine` membungkus seluruh lifecycle: load buffer → build chain → play/pause/seek → dispose. Beberapa keputusan:

- **Chain di-rebuild saat ganti mode** (binaural ↔ speaker) — node type-nya beda, jadi `buildSpatialChain` dipanggil ulang, lalu chain lama di-disconnect. Posisi playback disimpan sebagai waktu dan dilanjutkan.
- **`cancelScheduledValues` sebelum re-schedule** — mengganti parameter orbit saat lagu sedang jalan tidak menumpuk automation lama.
- **Update parameter non-spasial in-place** — EQ, wet, preDelay memakai `setTargetAtTime` (20ms) agar tidak ada click/pop.

## Render Offline: Chain yang Sama, Konteks Berbeda

Export memakai `OfflineAudioContext` — ia merender audio seolah diputar, tapi tanpa speaker dan tanpa batas waktu real-time. Fungsi `buildSpatialChain` sengaja ditulis terhadap `BaseAudioContext` (parent class kedua konteks), jadi **chain yang sama persis** dipakai preview dan export. Yang berbeda hanya `scheduleOrbit` dipanggil dengan `startTime = 0` dan offset nol.

Pipeline export tiga tahap, dengan progress berbobot:

1. **Pitch/tempo** via SoundTouch (jika aktif) — chunked + yield, karena CPU-heavy
2. **Spatial + EQ + reverb** di `OfflineAudioContext` — kurva orbit dibangun ulang terhadap durasi hasil pitch (penting: kalau tempo diubah, durasi berubah → kurva harus dihitung ulang)
3. **Encode WAV PCM 16-bit** manual → `Blob` → download

## Feature Gating: Mode Eksklusif Admin

Satu keputusan produk yang ikut terbawa: mode **Drift** dan kontrol **pitch/tempo** tidak ditampilkan ke publik — eksklusif admin. Implementasinya satu API route kecil (`/api/tools/features`) yang cek session JWT yang sudah ada via `getCurrentUser()`, tanpa tabel database atau device fingerprint tambahan. Client fetch sekali saat mount; untuk non-admin, opsi Drift tidak dirender sama sekali dan `handleSpatial` memaksa `motion: "drift"` kembali ke `"orbit"` — gate ada di dua lapis (UI + logic).

## Trade-off yang Diterima

- **HRTF ≠ selalu lebih baik.** Safari tidak konsisten mendukung `panningModel: "HRTF"` dan bisa fallback ke `equalpower` — mode Speaker adalah jaring pengaman.
- **Memory.** Buffer PCM untuk lagu 6 menit ≈ 60MB per channel float; `OfflineAudioContext` butuh ~2× — makanya ada limit upload 100MB dan peringatan durasi.
- **WAV, bukan MP3.** Encoder MP3 di browser terlalu berat; WAV PCM lossless dan cukup untuk use case ini.
- **Bukan studio-grade.** SoundTouch dan HRTF bawaan browser adalah jalan tengah — trade-off yang masuk akal untuk tool gratis tanpa install.

## Penutup

Inti dari tool ini bukan node audio-nya — `PannerNode`, `ConvolverNode`, dan `StereoPannerNode` sudah ada. Yang dibangun adalah **lapisan determinisme di atasnya**: seeded noise untuk gerakan yang reproducible, kurva Float32Array untuk automation yang mulus, sinkronisasi ke posisi lagu, dan satu graph yang dipakai preview maupun export.

Coba langsung di [8D Audio Converter](/tools/8d-audio) — pakai headphone untuk mode Binaural, dan perhatikan bedanya kalau diganti mode Speaker.
