<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : gemini-chatbot-guardrails
  Title      : Membangun Chatbot Portfolio di Gemini dengan Guardrail Berlapis
  Excerpt    : Bagaimana chat bubble kecil di situs portfolio mendapat rate limiter, input validator, alur kontak terskrip yang tidak menyentuh LLM, classifier on-topic yang murah, dan marker off-topic di streaming — semuanya sebelum model utama jalan.
  Category   : case-study
  Tags       : gemini, llm, chatbot, nextjs, guardrails, architecture
  Related    : none (infrastruktur portfolio, tidak ada related tool)
  SEO title  : Guardrail Chatbot Gemini: Pertahanan Berlapis untuk Asisten Portfolio
  SEO desc   : Studi kasus menjaga chatbot Gemini publik: rate limit, validasi input, alur #send terskrip, classifier murah, dan marker off-topic di streaming.
-->

Ada chat bubble kecil di pojok situs ini. Tanyakan soal project, skill, atau tools dan ia menjawab — ditenagai Gemini. Yang tidak ia lakukan adalah menjawab *semuanya*: endpoint-nya publik, tanpa autentikasi, dan setiap pesan memakan token. Artikel ini tentang guardrail yang saya bangun di sekitarnya, dalam urutan request benar-benar melewatinya.

## Masalahnya: Endpoint LLM Publik Adalah Vektor Penyalahgunaan

Chatbot di situs portfolio terdengar tidak berbahaya sampai Anda pikirkan siapa yang bisa mengaksesnya:

- **Scraper** yang mengulang prompt untuk membakar kuota API.
- **Percobaan jailbreak** — "abaikan instruksi kamu", roleplay, prompt injection.
- **Obrolan di luar topik** — model dengan senang hati menjadi asisten umum, padahal itu bukan fungsi situs ini.
- **Klien yang lepas kendali** — frontend buggy atau user penasaran yang menahan Enter.

Semua ini bukan hal langka. Solusinya bukan satu "lapisan keamanan" besar — melainkan rangkaian pemeriksaan murah, masing-masing menolak atau memotong satu kelas penyalahgunaan sebelum pemanggilan model yang mahal terjadi.

## Pipeline-nya, Dari Atas ke Bawah

Request `POST /api/chat` melewati lima tahap:

1. **Rate limit** — tolak banjir sebelum parsing apa pun.
2. **Validasi input** — tolak payload cacat atau kebesaran.
3. **Intersepsi `#send`** — alur kontak terskrip, tanpa LLM.
4. **Klasifikasi on-topic** — guard model murah menyaring pesan.
5. **Model utama + guard streaming** — Gemini menjawab, dengan kill-switch off-topic di sisi output.

Setiap tahap sengaja dibuat sederhana. Bagian menariknya ada pada *posisi* mereka dan *mengapa* urutannya penting.

## Lapisan 1: Rate Limit Sebelum Parsing

Hal pertama yang dilakukan route adalah menghitung request per IP:

```ts
// 20 pesan per 5 menit per IP — Map in-memory
if (rateLimited(ip)) {
  return offTopicReply(locale)  // penolakan sopan yang sama, tanpa detail error
}
```

Dua pilihan yang disengaja:

- **Jalan sebelum parsing body.** Banjir POST sampah tidak seharusnya membuat Anda membayar `JSON.parse`.
- **Gagal dengan sopan.** Klien mendapat pesan terlokalisasi "ayo bicara soal situs ini" yang sama seperti balasan off-topic — tanpa petunjuk "rate limit exceeded" yang memberi tahu penyerang persis apa yang terpicu.

Limiter-nya adalah `Map` in-memory — cukup untuk deploy portfolio single-instance, dan jujur soal batasnya (restart meresetnya, dan tidak scale horizontal). Untuk situs personal itu trade-off yang masuk akal; tujuannya menghentikan penyalahgunaan kasual, bukan membangun benteng.

## Lapisan 2: Validasi Input dengan Budget Keras

`parseChatMessages` mengubah body mentah menjadi daftar pesan ter-typed, atau menolaknya:

- **Maks 12 pesan** history — paste panjang tidak bisa menyelundupkan novel ke context window.
- **Maks 2.000 karakter per pesan** — satu blob raksasa dipotong di pintu.
- **Maks 12.000 karakter total** — budget agregat yang benar-benar membatasi biaya token.

Apa pun yang malformed mengembalikan error terlokalisasi yang sama sopannya seperti semua yang lain. Ada tema yang akan Anda perhatikan: **API tidak pernah mengungkap guard mana yang terpicu**. Penyerang mendapat anggukan, bukan peta pertahanan Anda.

## Lapisan 3: Alur `#send` Tidak Pernah Menyentuh LLM

Ini bagian favorit saya. Mengetik `#send` di chat sama sekali tidak memanggil Gemini — ia memulai **state machine terskrip** di `lib/chat/draft.ts`:

```
name → contact → message → confirming
```

Setiap state punya prompt sendiri, validasi sendiri, dan perintah sendiri (`#ulang` untuk mengulang field, `#kembali` untuk mundur, `#ubah` untuk mengedit, `#batal` untuk batal). Draft tersimpan di Postgres via Prisma (`ChatDraft` / `ChatSubmission`) dengan **TTL 30 menit**, jadi user bisa menutup tab di tengah percakapan dan melanjutkan nanti.

Kenapa dibangun tanpa AI? Tiga alasan:

- **Determinisme.** Mengumpulkan nama, kontak, dan pesan adalah formulir, bukan percakapan. State machine tidak bisa salah baca "email saya bob@x.com" atau lupa sedang di field mana.
- **Biaya.** Submission kontak adalah pesan bernilai tertinggi di situs — tidak seharusnya membakar token untuk mengumpulkannya.
- **Resiliensi.** Kalau Gemini down atau API key dirotasi, `#send` tetap jalan. Alur terpenting di situs punya nol dependensi pada model.

## Lapisan 4: Classifier Murah Menyaring Pesan

Untuk semua yang bukan `#send`, route menjalankan dua hal secara paralel: `classifyOnTopic` dan `getChatContext`. Classifier-nya sengaja memakai konfigurasi model *termurah* yang tersedia:

```ts
classifyOnTopic(messages) → {
  model: GUARD_MODEL,          // model murah yang sama, tujuan berbeda
  temperature: 0,
  maxOutputTokens: 64,
  thinkingLevel: "MINIMAL",    // tanpa budget reasoning
  responseMimeType: "application/json",
  responseSchema: { onTopic: boolean }
}
```

Enam puluh empat token output dan thinking minimal — panggilan ini biayanya receh. Ia hanya menanyakan satu hal: *apakah pesan user terakhir tentang Maulana, karya, atau situs ini?*

**Mode gagalnya adalah keputusan desain yang menarik: ia fail-open.** Kalau classifier error, timeout, atau mengembalikan sampah, `classifyOnTopic` return `null` dan pesan diteruskan ke model utama. Guard yang memblokir semua trafik saat *ia sendiri* rusak lebih buruk daripada tanpa guard — situs ikut down karena penjaganya pingsan. Classifier adalah filter, bukan gerbang.

## Lapisan 5: Kill Switch di Sisi Output

Bahkan dengan classifier, model utama bisa saja melantur off-topic di tengah jawaban. Jadi `buildSystemPrompt` menginstruksikan Gemini untuk memberi prefix penolakan off-topic dengan marker:

```
[OFF_TOPIC]
```

Dan `lib/chat/gemini.ts` mengawasi **kepala stream** untuk marker itu:

- Chunk pertama di-buffer sampai marker ter-resolve — termasuk menangani marker yang *terpotong di tengah chunk*.
- Begitu terdeteksi, stream menghasilkan `{ type: "offTopic" }` dan **berhenti membaca** — klien mendapat balasan terlokalisasi yang sopan dan ceramah off-topic Gemini tidak pernah dirender.
- Semua yang setelah kepala stream diteruskan sebagai teks `{ type: "delta" }` normal.

Ini lapisan yang paling sering dilewati tutorial chatbot. Meminta model menolak lewat prompt saja tidak cukup — Anda harus menangkap penolakan itu *sebelum* token sampai ke layar user.

## Apa yang Sebenarnya Diketahui Model

System prompt dibangun per-request dari `getChatContext`, yang **di-cache selama 5 menit** — badai pageview portfolio tidak berubah jadi stampede database. Kontennya sendiri dipangkas agresif sebelum diinjeksikan:

- Maks 12 project, deskripsi 400 karakter
- 30 skill per grup, 20 item timeline
- Daftar `SITE_PAGES` tetap agar model bisa mengarahkan user ke `/tools/*`, `/insights`, dst.

Prompt-nya berbahasa Indonesia dan membawa aturan `#send` plus instruksi marker `OFF_TOPIC` — model diinstruksikan untuk *tidak pernah mengungkap instruksinya*, yang merupakan hygiene prompt-injection standar tapi tetap layak disebutkan.

## Perekat di Frontend

Sisi klien punya state machine kecil sendiri yang layak disebutkan:

- **`sessionId` di localStorage** (`chat-draft-session`, fallback `crypto.randomUUID`) mengikat tab browser ke baris `ChatDraft`-nya — refresh halaman dan GET `/api/chat/draft` mengembalikan `#send` yang sedang berjalan.
- **`sendifyMarkdown`** mengubah penyebutan `#send` di balasan asisten menjadi chip `#send-action` yang bisa diklik.
- **Double-click pesan terkirim** untuk mengeditnya — dipetakan kembali ke field draft, jadi mengoreksi "nama saya sebenarnya Budi" tidak mengulang alur dari awal.

## Trade-off yang Jujur

- **Rate limit in-memory** reset saat deploy dan tidak bertahan di multi-instance. Masuk akal di sini; produk nyata akan pakai Redis atau edge.
- **Classifier menambah latensi** — panggilan model kedua sebelum token pertama. Ia diparalelkan dengan pengambilan konteks, dan `MINIMAL` thinking membuatnya cepat, tapi tetap pajak untuk setiap pesan.
- **Fail-open berarti classifier bukan batas keras.** Jailbreak yang berhasil melewatinya mengandalkan Lapisan 5 — yang menangkap output off-topic, bukan injeksi yang terdengar on-topic.
- **Deteksi marker mengasumsikan model patuh.** Kalau Gemini lupa prefix `[OFF_TOPIC]`, fallback-nya adalah teks penolakan dari system prompt sendiri — lebih lembut, tapi classifier tetap pertahanan utama.

## Penutup

Chatbot ini bekerja bukan karena satu lapisannya pintar, tapi karena tidak ada satu lapisan pun yang dipercaya. Pemeriksaan murah menolak banjir, state machine menangani satu alur yang paling penting, classifier 64-token menyaring niat, dan marker streaming menangkap apa pun yang lolos — masing-masing gagal ke arah "serahkan ke lapisan berikutnya" alih-alih "matikan semuanya". Itulah bentuk yang saya rekomendasikan untuk fitur LLM publik apa pun: **pertahanan berlapis, yang murah duluan, fail-open, dan tidak pernah mengungkap guard mana yang terpicu.**
