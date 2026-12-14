<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : panduan-tools-slowed-reverb
  Title      : Panduan Slowed + Reverb: Konsep, Genre, dan Kapan Memakainya
  Excerpt    : Kenali slowed + reverb sebagai genre — bedanya dengan nightcore, daycore, dan dreamy — kapan tiap gaya cocok dipakai, dan mitos teknis yang sering keliru soal pitch dan tempo.
  Category   : tutorial
  Tags       : slowed-reverb, audio, genre, music, panduan
  Related    : relatedTool = "slowed-reverb"; relatedProjectSlug opsional
  SEO title  : Panduan Slowed + Reverb: Konsep, Beda Nightcore/Daycore, dan Tips (2026)
  SEO desc   : Pahami slowed + reverb sebagai genre — perbedaan dengan nightcore dan daycore, kapan tiap gaya dipakai, dan kesalahan teknis yang sering terjadi soal pitch dan tempo.
-->

Slowed + reverb adalah genre yang mendominasi TikTok, Reels, dan Shorts — tapi banyak yang memakainya tanpa benar-benar paham apa yang membedakannya dari nightcore atau daycore, atau kenapa pitch ikut turun saat tempo diperlambat. Artikel ini panduan konsepnya; untuk tutorial langkah-demi-langkah memakai tool-nya, lihat [Cara Membuat Slowed + Reverb Online](/articles/how-to-make-slowed-reverb).

## Apa Itu Slowed + Reverb, Sebenarnya?

Secara teknis, slowed + reverb adalah dua operasi berurutan:

1. **Time-stretch** — durasi audio diperpanjang (misalnya 0.85× artinya output 1/0.85 ≈ 1.18× lebih panjang)
2. **Pitch transpose** — nada digeser turun mengikuti atau melebihi perubahan tempo
3. **Reverb** — sinyal dicuci ruang untuk menambah kedalaman dan suasana "dreamy"

Yang membuat genre ini khas bukan salah satu langkahnya, melainkan **kombinasinya**: tempo lambat + pitch rendah + wash reverb menciptakan kesan berat, emosional, dan sedikit melankolis. Melody lagu asli tetap recognizable — itu bedanya dengan remix yang benar-benar mengubah lagu.

## Peta Genre: Slowed, Nightcore, Daycore, Dreamy

Keempat istilah ini sering tertukar. Begini pemetaannya:

| Gaya | Speed | Pitch | Karakter | Cocok untuk |
|---|---|---|---|---|
| **Slowed + Reverb** | 0.75–0.9× | Turun mengikuti speed | Berat, dreamy, emosional | Sad edit, R&B, phonk, bedroom pop |
| **Nightcore** | 1.2–1.4× | Naik mengikuti speed | Ceria, energik, cepat | TikTok upbeat, remix pop |
| **Daycore** | 0.6–0.75× | Turun ekstrem | Lambat, kadang "robotic" | Edit experimental, lo-fi ekstrem |
| **Dreamy / Ambient** | 0.8–0.95× | Sedikit turun | Lapisan reverb dominan | Background video, meditasi |

Konvensi "pitch ikut speed" adalah default yang paling umum — karena di situlah karakter genre-nya. Kalau pitch dipertahankan saat tempo diubah, hasilnya lebih mirip remix lo-fi instrumental, bukan slowed klasik.

## Mitigasi Umum: Kenapa Pitch Turun?

Ini kesalahan teknis paling sering: orang mengira pitch turun karena "file diputar lebih lambat" (seolah `playbackRate`). Kenyataannya lebih halus — tool modern seperti [Slowed + Reverb](/tools/slowed-reverb) memakai **SoundTouch**, library time-stretch yang memisahkan tempo dan pitch. Pitch turun *karena disetting begitu*, bukan karena konsekuensi memperlambat.

Konsekuensinya ada dua mode yang sering ditawarkan:

- **Preserve pitch OFF (default)** — pitch = speed. Inilah suara slowed yang kita kenal.
- **Preserve pitch ON** — tempo berubah, pitch tetap. Berguna kalau mau efek tempo tanpa mengubah nada vokal.

Memahami ini penting saat Anda mau reproduksi "slowed versi X" — Anda perlu tahu apakah pitch drop-nya disengaja atau efek samping.

## Kapan Memakai Gaya yang Mana

- **Konten emosional/sad edit** → slowed + reverb, wet sedang-tinggi, decay menengah
- **Konten enerjik/upbeat** → nightcore, tanpa reverb atau wet rendah
- **Suasana lo-fi/retro** → daycore atau slowed dengan preserve pitch ON
- **Background/meditasi** → dreamy, wet tinggi, speed mendekati 0.9×

Aturan praktis: **pitch turun = karakter**, **wet tinggi = suasana**, **speed = energi**. Tiga knob itu sudah cukup untuk menavigasi 90% genre ini.

## Privasi & Praktik Baik

Semua tool browser modern — termasuk yang di situs ini — memproses audio **lokal di perangkat**. File tidak diupload, tidak ada antrean server, tidak ada yang bisa bocor. Ini penting untuk lagu yang belum dirilis atau konten berlisensi ketat.

Dan catatan hak cipta yang tetap berlaku: slowed + reverb adalah teknik transformasi untuk konten Anda sendiri atau sesuai lisensi — hormati karya musisi aslinya.

## Lanjut ke Praktik

Kalau Anda sudah paham konsepnya dan mau eksekusi, panduan langkah-demi-langkahnya ada di [Cara Membuat Slowed + Reverb Online](/articles/how-to-make-slowed-reverb) — upload, speed, pitch, EQ, preset reverb, dan export WAV. Untuk versi teknis mendalam, kami juga menulis tentang [cara kerja pitch shift di browser](/articles/pitch-shift-time-stretch-in-browser) dan [rantai reverb-nya](/articles/web-audio-eq-reverb-chain).
