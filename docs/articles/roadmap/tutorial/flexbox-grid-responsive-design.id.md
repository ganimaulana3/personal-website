<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : flexbox-grid-responsive-design
  Title      : Flexbox, Grid & Responsive Design: Layout di Balik Personal Website Ini
  Excerpt    : Kenapa satu situs bisa terasa rapi di HP maupun desktop? Kita bedah sistem layout-nya: kapan pakai flexbox, kapan grid, breakpoint Tailwind yang dipakai, dan pola mobile-first yang dipilih dengan sadar.
  Category   : tutorial
  Tags       : roadmap, level-1, css, flexbox, grid, responsive-design, tailwind, frontend
  Related    : none (topik Level 1 roadmap; level berikutnya: React fundamentals)
  SEO title  : Flexbox, Grid & Responsive Design: Cara Layout Personal Website Ini
  SEO desc   : Belajar flexbox, grid, dan responsive design lewat kode nyata: breakpoint Tailwind, pola mobile-first, dan kapan perlu render dua versi markup.
-->

Situs ini terlihat sederhana: ada halaman home, daftar proyek, dan beberapa tool audio. Tapi di baliknya ada sistem layout yang konsisten. Hampir tidak ada komponen yang "mengarang" tata letaknya sendiri, karena semuanya mengikuti tiga aturan CSS yang sama.

Di artikel ini kita bedah aturan-aturan itu dari sisi HTML/CSS murni, sebelum masuk ke React di artikel Level 1 berikutnya.

**Yang akan kamu pelajari:**

- Kapan memilih flexbox dan kapan memilih grid
- Pola layout nyata yang dipakai di situs ini, lengkap dengan kodenya
- Breakpoint Tailwind dan pendekatan mobile-first
- Kapan masuk akal merender dua versi markup untuk mobile dan desktop

## Prinsip dasar: layout adalah kotak di dalam kotak

Layout CSS modern di situs ini bertumpu pada dua mekanisme saja:

- **Flexbox** untuk elemen yang tersusun dalam *satu baris atau satu kolom* (header, tombol, badge).
- **Grid** untuk elemen yang tersusun dalam *dua dimensi*, yaitu baris dan kolom (hero, grid kartu, statistik).

Aturan praktisnya: **kalau bentuknya baris, pakai flex. Kalau bentuknya matriks, pakai grid.** Hampir tidak ada kasus ambigu, karena desainnya memang disusun dengan pola itu.

## Flexbox: satu dimensi, banyak pilihan alignment

Hampir setiap "baris" di situs ini adalah flex container. Contoh yang paling sering muncul adalah header kartu, dengan judul di kiri dan link "Lihat semua" di kanan:

```tsx
<div className="flex items-center justify-between">
  <div className="flex items-center gap-2.5"> ... </div>
  <Link className="flex items-center gap-1"> ... </Link>
</div>
```

*Pola yang sama dipakai di `components/SkillsCard.tsx` dan `components/TimelineCard.tsx`.*

Beberapa hal yang perlu kamu perhatikan dari contoh ini:

- `flex` mengaktifkan flex container, dengan arah default `row`.
- `items-center` setara `align-items: center`, yaitu meratakan konten secara vertikal di dalam baris.
- `justify-between` setara `justify-content: space-between`, sehingga item pertama menempel ke kiri dan item terakhir ke kanan.
- `gap-2.5` memberi jarak `0.625rem` antar item. Ini lebih modern dan lebih sulit salah dibanding `margin` manual di tiap anak.

### Class flex yang sering dipakai

| Class | CSS | Fungsi di situs ini |
|---|---|---|
| `flex-1` | `flex: 1 1 0%` | Mengambil sisa ruang, dipakai di kolom teks hero |
| `min-w-0` | `min-width: 0` | Mengizinkan flex item menyusut di bawah ukuran kontennya |
| `shrink-0` | `flex-shrink: 0` | Mencegah item menyusut, dipakai di avatar dan ikon |
| `truncate` | `overflow: hidden; text-overflow: ellipsis; white-space: nowrap` | Memotong nama skill yang kepanjangan dengan rapi |

### Jebakan klasik: `min-w-0`

`min-w-0` layak dapat perhatian khusus. Secara default, flex item punya `min-width: auto`, jadi ia menolak menyusut lebih kecil dari kontennya. Akibatnya, satu nama yang panjang bisa memecahkan seluruh baris.

Jadi kalau di dalam flex item ada `truncate` atau `whitespace-nowrap`, tambahkan `min-w-0`. Ini bug yang paling sering muncul di layout flex.

## Grid: dua dimensi dengan kolom yang jelas

Pakai grid saat layout punya baris *dan* kolom dengan proporsi yang terukur. Ada empat pola yang dipakai di situs ini.

### 1. Hero dengan kolom fraksional

```tsx
<section className="relative flex items-center gap-5
  md:grid md:grid-cols-[1.15fr_0.85fr] md:items-center md:gap-12">
```

*Ada di `components/home/HomeContent.tsx`, dengan fallback di `app/(main)/page.tsx`.*

- `md:grid-cols-[1.15fr_0.85fr]` adalah arbitrary value Tailwind yang diterjemahkan menjadi `grid-template-columns: 1.15fr 0.85fr`. Kolom teks mendapat sekitar 58% lebar, kolom foto sekitar 42%.
- Unit `fr` adalah bagian dari sisa ruang. Ini lebih fleksibel daripada `px` karena skalanya mengikuti ukuran container.
- Perhatikan polanya: elemen yang sama berupa `flex` di mobile dan berubah jadi `grid` di `md`. Satu markup, dua layout.

### 2. Statistik dan badge dengan kolom tetap

```tsx
{/* Statistik di home */}
<div className="grid grid-cols-3 gap-3 md:gap-4">

{/* Badge skills */}
<div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:gap-3">
```

- `grid-cols-3` selalu menghasilkan tiga kolom. Item yang berlebih otomatis mengalir ke baris berikutnya.
- `grid-cols-2 sm:grid-cols-4` berarti 2 kolom di HP dan 4 kolom mulai `sm` (640px). Inilah inti responsive grid: deklarasikan jumlah kolom per breakpoint, bukan satu angka ajaib.

### 3. Daftar artikel yang responsif

```tsx
<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
```

*Ada di `app/(main)/articles/page.tsx`.*

Satu grid melayani tiga ukuran layar: 1 kolom di HP, 2 di tablet, dan 3 di desktop, tanpa satu baris JavaScript pun.

### 4. Kartu proyek: arah flex yang berbalik

```tsx
<div className="flex flex-col gap-5 ... sm:flex-row sm:items-center ...">
```

*Ada di `components/projects/ProjectsContent.tsx`.*

Kali ini yang berganti bukan `flex` ke `grid`, melainkan **arah** flex-nya. Kartu proyek tersusun vertikal di HP (`flex-col`), lalu berbalik horizontal di `sm` (`flex-row`), dengan thumbnail di kiri dan konten di kanan.

Di halaman yang sama, barisan filter kategori memakai pola lain:

```tsx
<div className="flex items-center gap-3 overflow-x-auto pb-2 ...">
  <button className="... shrink-0 ..."> ... </button>
</div>
```

Chip filter tidak pernah turun ke baris baru. `overflow-x-auto` membuatnya bisa di-scroll horizontal, dan `shrink-0` di tiap chip mencegah tombol menyusut saat ruang habis. Ini responsivitas tanpa breakpoint sama sekali: biarkan overflow, lalu beri ruang untuk scroll.

## Bonus: masonry dengan `columns`, bukan grid

```tsx
<section className="gap-4 md:columns-2 md:gap-6">
  <BlurFade className="mb-4 break-inside-avoid md:mb-6">
```

Section kartu di home (karir, pendidikan, about, skills) memakai **CSS multi-column**, bukan grid. Alasannya, tinggi tiap kartu tidak seragam, dan masonry terasa lebih natural untuk kasus itu. `break-inside-avoid` mencegah satu kartu terpotong di tengah saat berpindah antar kolom.

## Responsive design: mobile-first dengan breakpoint

Situs ini sepenuh hati mobile-first. Layout dasar ditulis untuk layar kecil, lalu ditingkatkan di breakpoint yang lebih besar.

### Breakpoint Tailwind yang dipakai

| Prefix | Min-width | Artinya |
|---|---|---|
| `sm:` | 640px | HP landscape / tablet kecil |
| `md:` | 768px | Tablet / laptop kecil (**paling sering dipakai**) |
| `lg:` | 1024px | Desktop |

`md:` mendominasi karena container situs sendiri beralih di titik itu:

```tsx
<div className="mx-auto min-h-dvh max-w-md px-5 ... md:max-w-6xl md:px-8 ...">
```

*Ada di `app/(main)/layout.tsx`.*

Lebar maksimum konten adalah `28rem` (setara HP besar) di mobile, lalu melebar jadi `72rem` di `md` ke atas. Semua halaman mewarisi kerangka ini, jadi spacing yang konsisten datang gratis.

### Render ganda: `md:hidden` vs `hidden md:flex`

Untuk bagian yang strukturnya sangat berbeda antara mobile dan desktop, situs ini *sengaja* merender dua versi markup. Tujuannya supaya CSS tidak dipaksa menambal perbedaan struktural:

```tsx
{/* Stats: layout mobile vs desktop */}
<div className="md:hidden"> ... ikon + nilai pendek ... </div>
<div className="hidden items-center gap-4 md:flex"> ... ikon besar + nilai penuh ... </div>
```

*Ada di `components/home/HomeContent.tsx`.*

Pendekatan ini punya trade-off:

- **Kekurangan:** DOM membawa dua versi, sehingga HTML lebih besar. State dan logic juga harus dijaga agar tidak duplikatif. Di sini nilai dihitung sekali di array `stats`, dan hanya presentasinya yang dobel.
- **Kelebihan:** setiap versi bisa dioptimalkan sendiri. Label stat di mobile, misalnya, sengaja memakai versi pendek (`experienceShort`) karena ruangnya sempit.

### Atribut `sizes` pada `next/image`

```tsx
<Image src={profile.avatarUrl} fill
  sizes="(max-width: 768px) 112px, 320px" preload />
```

Avatar hero memberi tahu browser lebar gambar yang *akan* dirender di tiap viewport. Browser lalu memilih srcset yang paling pas, sehingga bandwidth di HP lebih hemat. Layout tahu lebar kotaknya, dan `sizes` meneruskan kebutuhan itu ke aset gambar.

### Skeleton yang mencerminkan layout asli

`HomeFallback` di `app/(main)/page.tsx` membangun ulang kerangka halaman yang sama persis, yaitu hero `flex`, stats `grid-cols-3`, lalu kartu `md:columns-2`, dengan komponen `Skeleton`.

Tujuannya agar bentuk layout tetap terjaga saat data masih loading, sehingga konten asli tidak "melompat" ketika tiba. Skeleton yang tidak mirip dengan grid aslinya akan merusak perceived performance, dan masalah ini sering tidak disadari.

## Ringkasan: peta pemakaian di repo ini

| Kebutuhan | Mekanisme | Contoh |
|---|---|---|
| Header kartu (judul + aksi) | flex + `justify-between` | `SkillsCard`, `TimelineCard` |
| Baris sosial / tombol | flex + `gap-*` | `HomeContent` |
| Kolom teks hero | flex, lalu grid fraksional di `md` | `HomeContent`, `HomeFallback` |
| Statistik 3 kolom | `grid-cols-3` | `HomeContent` |
| Badge skills responsif | `grid-cols-2 sm:grid-cols-4` | `SkillsCard` |
| Grid artikel | `grid-cols-1 sm:2 lg:3` | `articles/page.tsx` |
| Kartu proyek (vertikal ke horizontal) | `flex-col sm:flex-row` | `ProjectsContent.tsx` |
| Filter chips scroll horizontal | `overflow-x-auto` + `shrink-0` | `ProjectsContent.tsx` |
| Section kartu masonry | `columns-2` + `break-inside-avoid` | `HomeContent` |
| Container halaman | `max-w-md md:max-w-6xl` | `app/(main)/layout.tsx` |
| Konten beda total per device | render ganda `md:hidden` / `hidden md:flex` | stats & CTA home |

## Kesalahan umum yang dihindari di sini

- **Memakai `margin` antar anak sebagai spacing.** Situs ini konsisten memakai `gap-*`, jadi masalah margin collapse dan jarak yang tidak seragam hilang.
- **Memberi lebar tetap pada flex item.** Teks panjang diatasi dengan `min-w-0` + `truncate`, bukan dengan memotong konten lewat JavaScript.
- **Memaksa satu markup jadi dua layout dengan hack ala `!important`.** Peralihan `flex` ke `grid` dilakukan lewat variant `md:`, sehingga class string tetap menjadi satu sumber kebenaran.
- **Menganggap grid sama dengan flex dua dimensi.** Grid punya *track* (kolom dan garis) yang bisa disejajarkan lintas baris, sedangkan flex tidak punya konsep itu. Karena itulah masonry memilih `columns`, bukan grid.

## Kesimpulan

Fondasi layout situs ini bisa diringkas dalam satu kalimat: **flex untuk baris, grid untuk matriks, breakpoint `sm`/`md`/`lg` untuk naik kelas, dan selalu mulai dari mobile.**

Tidak ada framework layout dan tidak ada CSS custom untuk positioning. Tailwind utility plus tiga pola di atas sudah cukup untuk seluruh situs, dari halaman publik sampai grid admin.

Memahami ini adalah prasyarat sebelum masuk ke React fundamentals, karena semua komponen di `components/` pada akhirnya hanyalah fungsi yang mengembalikan struktur kotak-kotak ini.

**Selanjutnya:** di artikel Level 1 berikutnya kita masuk ke React fundamentals dan melihat bagaimana kotak-kotak ini dibungkus jadi komponen yang bisa dipakai ulang.