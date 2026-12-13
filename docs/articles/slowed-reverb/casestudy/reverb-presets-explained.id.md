<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : reverb-presets-explained
  Title      : Kenapa Preset Reverb Begini: Merancang Impulse Response untuk Slowed + Reverb
  Excerpt    : Setiap preset di Slowed + Reverb sebenarnya hanya tiga angka — decay, damping, preDelay — tapi angka-angka itu mengkode perilaku akustik nyata. Begini cara tiap preset dipilih dan kedengarannya seperti apa.
  Category   : case-study
  Tags       : web-audio, reverb, presets, audio, casestudy
  Related    : relatedTool = "slowed-reverb"; relatedProjectSlug opsional
  SEO title  : Preset Reverb Dijelaskan: Decay, Damping & PreDelay di Slowed + Reverb
  SEO desc   : Cara preset reverb di Slowed + Reverb dirancang — generate impulse response, parameter decay/damping/preDelay, mixing preset, dan pemetaan ke genre.
-->

Buka [Slowed + Reverb](/tools/slowed-reverb) dan bagian reverb menawarkan delapan preset: None, Elve Den, Cloakroom, Elve Den Cloakroom, Basement, Hall, Plate, dan Church. Semuanya terdengar berbeda secara nyata — padahal di baliknya, tiap preset hanyalah **tiga angka**. Artikel ini menjelaskan arti akustik angka-angka itu, bagaimana presetnya dirancang, dan mana yang cocok untuk situasi apa.

## Reverb Adalah Sidik Jari sebuah Ruangan

Reverb nyata adalah yang terjadi saat suara memantul dari dinding, langit-langit, dan perabotan. Yang membedakan concert hall dari kamar mandi bukan "reverb lebih banyak" — melainkan *bentuk* decay-nya:

- **Decay time** — berapa lama pantulan butuh untuk mati. Ruangan kecil mati cepat; katedral berdengung berdetik-detik.
- **Damping** — frekuensi tinggi terserap lebih cepat daripada rendah. Karpet dan gorden memangsa treble; dinding batu memantulkannya. Makanya tail reverb nyata makin lama makin gelap.
- **Pre-delay** — jeda antara suara kering dan pantulan pertama. Ruangan besar punya jeda yang terasa; ruangan kecil mengaburkannya.

`ConvolverNode` mereproduksi semua ini dengan *impulse response* — rekaman (atau sintesis) dari "suara ruangan" saat dipukul klik. Tool kami meng-generate IR ini secara prosedural — tanpa sample — jadi tiap preset adalah ruang akustik yang diparameterkan.

## Tiga Parameter

Setiap preset di `lib/audio/presets.ts` adalah triple:

```ts
{ decay: number;    // detik — panjang tail, titik -60dB
  damping: number;  // 0..1 — seberapa cepat high-end terserap
  preDelay: number; // detik — jeda sebelum pantulan pertama }
```

Dipetakan ke generator (`generateImpulse` di `lib/audio/impulse.ts`):

- **Decay** menentukan laju decay eksponensial — kode menargetkan −60dB tepat di detik ke-`decay`.
- **Damping** menentukan cutoff lowpass awal: `18000 × 0.02^damping` Hz. Pada damping 0 cutoff-nya 18kHz (terang); pada damping 1 sekitar 360Hz (sangat gelap). Cutoff lalu *terus turun* sepanjang tail — frekuensi tinggi mati lebih dulu, persis seperti ruangan nyata.
- **Pre-delay** menyisipkan silence di awal IR — sinyal kering sampai lebih dulu sebelum ada pantulan.

## Daftar Preset, Didecode

| Preset | Decay | Damping | PreDelay | Karakter akustik |
|---|---|---|---|---|
| None | — | — | — | Bypass — dry saja |
| Elve Den | 2.6s | 0.45 | 15ms | Ruangan sedang, hangat — suara khas slowed+reverb |
| Cloakroom | 1.4s | 0.65 | 8ms | Kecil, mati, gelap — ruang belakang klub yang intim |
| Elve Den Cloakroom | 2.0s | 0.55 | 12ms | Blend IR 50/50 dari dua preset di atas |
| Basement | 3.2s | 0.80 | 20ms | Panjang, gelap, teredam — basement beton |
| Hall | 4.5s | 0.50 | 30ms | Ruang besar terang — energi concert hall |
| Plate | 3.6s | 0.15 | 5ms | Panjang tapi terang, tanpa pre-delay — plate reverb ala EMT |
| Church | 5.5s | 0.70 | 40ms | Besar, jauh, gelap — tail katedral |

Dua detail yang layak dicatat:

- **Plate adalah yang aneh** — damping 0.15 menjaga high-end tetap hidup selama 3.6 detik, dan pre-delay 5ms membuat pantulan datang hampir seketika. Itu disengaja: plate reverb (jenis hardware yang dipakai di rekaman klasik) tidak punya "ruangan" — hanya kilau metalik yang terang.
- **Pre-delay skalanya dengan ukuran** — Church dapat 40ms, Cloakroom 8ms. Anda bisa *mendengar* ruangan membesar sebelum Anda mendengar warnanya menggelap.

## Mixing Preset: Elve Den Cloakroom

Satu preset tidak muat rapi dalam bentuk `{decay, damping, preDelay}`: blend. `elve-cloakroom` mendeklarasikan array `mix` — dua preset komponen dengan bobot 0.5 masing-masing. Generator merender kedua IR, menjumlahkannya per-sample, lalu menormalisasi ulang ke peak 0.9.

Hasilnya berada *di antara* induknya tapi bukan sekadar rata-rata — pantulan awal datang dari kedua ruang, dan decay gabungannya punya envelope yang sedikit lebih kompleks daripada keduanya. Ini sedulan kecil dari apa yang dilakukan desainer reverb algoritmik saat melapisi ruangan.

## Memilih Preset: Peta Praktis

- **Elve Den** — default bukan tanpa alasan: 2.6s cukup panjang untuk mengaburkan transien menjadi wash yang dreamy, damping 0.45 menjaga vokal tetap terbaca. Mulai dari sini.
- **Cloakroom** — saat lagu sudah padat. Reverb pendek + gelap menambah ruang tanpa menguburkan mix.
- **Basement** — untuk edit lo-fi atau phonk-adjacent yang moody. Damping berat (0.8) menjinakkan high-end keras — cocok dipadukan dengan pitch slowed.
- **Hall / Church** — untuk edit dramatis, sinematik. Pakai hemat: tail 4.5–5.5s akan mengubur bagian vokal yang cepat.
- **Plate** — saat Anda mau reverb "studio" yang jelas tanpa karakter ruangan. Bagus untuk vokal dan snare.

Dan slider **wet** (0–1, dipetakan ke gain `wet × 1.1` dengan dry di `1 − wet × 0.5`) mengatur blend-nya — preset membentuk ruang, wet menentukan seberapa banyak ruang itu yang Anda dengar.

## Kenapa Tidak Cukup Satu Knob "Reverb"?

Karena reverb bukan satu dimensi. Satu slider decay-time tidak bisa mengekspresikan "ruangan gelap" vs "plate terang" vs "katedral raksasa" — itu berbeda dalam *perilaku spektral* sepanjang waktu, bukan sekadar panjang. Tiga parameter per preset adalah minimum yang bisa menangkapnya, dan delapan preset mencakup area berguna dari ruang itu untuk genre yang benar-benar di-slow: R&B, phonk, bedroom pop, dan edit sinematik.

## Coba Sendiri

Di [Slowed + Reverb](/tools/slowed-reverb), muat lagu yang sama dan pindah-pindah antara **Elve Den**, **Basement**, dan **Church** pada level wet yang sama — perbedaan panjang tail dan kekegelapannya langsung terasa. Lalu coba **Elve Den Cloakroom** untuk mendengar seperti apa ruang hasil blend.
