<!--
  Metadata artikel (isi di admin, jangan ikut paste ke content):
  Slug       : react-fundamentals-components-props-state-hooks
  Title      : React Fundamentals: Components, Props, State, dan Hooks
  Excerpt    : Fondasi React yang dipakai di seluruh situs ini: komponen sebagai fungsi, props sebagai input, useState untuk interaktivitas, useEffect untuk sinkronisasi, dan useMemo/useCallback untuk performa.
  Category   : tutorial
  Tags       : roadmap, level-1, react, hooks, usestate, useeffect, usememo, usecallback, frontend
  Related    : modern-javascript-modules-async-array-methods, flexbox-grid-responsive-design
  SEO title  : React Fundamentals: Components, Props, State, dan Hooks
  SEO desc   : Belajar React fundamentals lewat kode nyata: komponen dan props, useState, useEffect dengan cleanup, useMemo untuk data turunan, dan useCallback untuk referensi stabil.
-->

Dua artikel sebelumnya membahas CSS dan JavaScript. Sekarang kita masuk ke React, tapi bukan React "secara teori". Hampir semua konsep fundamentalnya sudah ada di repo ini, jadi kita bedah langsung dari kodenya.

**Yang akan kamu pelajari:**

- Apa itu komponen dan bagaimana props bekerja
- Kapan `useState` dipakai dan apa artinya "interaktif"
- Pola `useEffect` beserta cleanup function-nya
- Bedanya `useMemo` dan `useCallback`, dan kapan keduanya benar-benar dibutuhkan

## Komponen dan props: fungsi yang mengembalikan UI

Di React, **komponen adalah fungsi biasa yang mengembalikan JSX**. Tidak ada class dan tidak ada `render()`. Cukup fungsi.

```tsx
export default function SkillsCard({ skills }: { skills?: SkillData[] }) {
  const items = (skills ?? [])
    .filter((s) => s.isFeatured)
    .slice(0, 8)
    .map((s) => ({ name: s.name, iconKey: s.iconKey }));
  ...
}
```

*Dari `components/SkillsCard.tsx`.*

Beberapa hal yang perlu kamu perhatikan:

- **Props adalah parameter pertama.** `SkillsCard` menerima `skills`, sebuah array opsional (`skills?`), lalu mengubahnya menjadi `items` untuk dirender.
- TypeScript mengetik props lewat signature fungsi. `{ skills }: { skills?: SkillData[] }` artinya "saya menerima objek dengan field `skills` opsional bertipe `SkillData[]`". Tidak perlu `propTypes` terpisah.
- `export default` dipakai untuk komponen yang diimpor satu per satu, seperti `import SkillsCard from "@/components/SkillsCard"`.

### Props bisa berupa elemen React

Contoh props yang lebih kaya ada di `components/TimelineCard.tsx`. Komponen ini menerima `title`, `icon` (berupa `ReactNode`), dan `items`, lalu merender ketiganya. Parent-nya (`HomeContent`) tinggal memberi data:

```tsx
<TimelineCard
  title={dict.home.careerTitle}
  icon={<Briefcase className="h-5 w-5" />}
  items={getTimelinePreviewItems(timelineItems, "career", locale, 2)}
/>
```

Yang menarik ada di `icon`. Props tidak harus berupa string atau angka. Ia bisa berupa elemen React utuh (`<Briefcase />`), sehingga parent mengontrol *apa* yang tampil, sementara anak mengontrol *di mana* ia tampil.

### `key` dan remount

Di `TypewriterText.tsx`, ada trik kecil di akhir file:

```tsx
const segmentsKey = props.segments.map((s) => s.text).join("\0");
return <TypewriterInner key={segmentsKey} {...props} />;
```

`key` biasanya dipakai React untuk identitas item dalam list. Di sini ia dipakai lebih kreatif. Kalau `segments` berubah (misalnya saat ganti bahasa), `key` ikut berubah, sehingga React **me-remount** `TypewriterInner` dan semua `useState` internalnya kembali ke nilai awal.

Tanpa trik ini, animasi typewriter akan melanjutkan state lama yang sudah tidak masuk akal.

## useState: sumber interaktivitas

Komponen React bisa statis (server component, dibahas di Level 2) atau **interaktif** (client component). Interaktivitas butuh dua hal: `"use client"` di baris pertama file, dan state untuk mengingat kondisi saat ini.

Contoh paling sederhana ada di `HomeContent.tsx`:

```tsx
const [resumeOpen, setResumeOpen] = useState(false);
```

- `useState(false)` mengembalikan dua hal: nilai saat ini (`resumeOpen`) dan fungsi untuk mengubahnya (`setResumeOpen`).
- Klik tombol CV memanggil `setResumeOpen(true)`. React lalu me-render ulang komponen dengan nilai baru, dan `{resumeOpen && <ResumeSheet ... />}` pun muncul.
- State adalah alasan komponen re-render. Kamu tidak mengubah DOM secara manual. Kamu mengubah state, lalu React menghitung ulang apa yang harus tampil.

### State yang bekerja sama

`TypewriterText.tsx` menunjukkan kasus yang lebih kompleks, dengan empat state yang saling bekerja sama:

```tsx
const [segmentIndex, setSegmentIndex] = useState(0);
const [charCount, setCharCount] = useState(segments[0]?.text.length ?? 0);
const [deleting, setDeleting] = useState(true);
const [started, setStarted] = useState(false);
```

- `segmentIndex`: teks mana yang sedang tampil
- `charCount`: sudah berapa huruf yang tampil
- `deleting`: sedang mode hapus atau mode ketik
- `started`: apakah animasi sudah mulai

Ini pola yang umum. State yang kompleks dipecah jadi beberapa nilai kecil dengan satu tanggung jawab masing-masing, bukan satu state object raksasa.

> **Aturan praktis:** kalau sebuah nilai bisa dihitung dari props atau state lain, jangan jadikan ia state. Variabel `current = segments[segmentIndex]` dihitung langsung, bukan lewat `useState`, karena ia *turunan* dan bukan sumber kebenaran.

## useEffect: menyinkronkan dengan dunia luar

`useEffect` menjalankan kode **setelah render**, untuk hal-hal yang tidak bisa dilakukan saat render: timer, subscription, API browser, dan resource yang butuh cleanup.

### Pola 1: timer dengan cleanup

```tsx
useEffect(() => {
  const timer = setTimeout(() => {
    setCharCount((prev) => prev + (deleting ? -1 : 1));
  }, deleting ? deleteSpeed : delay);
  return () => clearTimeout(timer);
}, [started, deleting, charCount, ...]);
```

*Dari `TypewriterText.tsx`.*

- **Dependency array** di akhir menentukan kapan effect dijalankan ulang, yaitu setiap kali salah satu nilainya berubah.
- **Return function adalah cleanup.** Sebelum effect berikutnya jalan (atau komponen di-unmount), React memanggilnya. Di sini `clearTimeout` membatalkan timer lama supaya tidak ada dua timer berjalan bersamaan. Ini mencegah memory leak dan bug "state update on unmounted component".

### Pola 2: lifecycle resource

```tsx
useEffect(() => {
  engineRef.current = new PreviewEngine();
  engineRef.current.setOnEnded(() => setPlaying(false));
  return () => {
    engineRef.current?.dispose();
    engineRef.current = null;
  };
}, []);
```

*Dari `SlowedReverbTool.tsx`.*

`PreviewEngine` adalah Web Audio engine, resource mahal yang memegang koneksi audio. Dependency array yang **kosong** (`[]`) berarti "jalankan sekali saat mount". Cleanup-nya memanggil `dispose()` untuk melepas resource saat komponen hilang.

Inilah gunanya `useEffect`: pasangan setup dan cleanup untuk resource eksternal.

### Pola 3: custom hook

Custom hook adalah `useState` dan `useEffect` yang dikemas jadi satu:

```ts
export function useScrolled(threshold = 8) {
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  return scrolled;
}
```

*Dari `hooks/use-scrolled.ts`.*

Custom hook hanyalah **fungsi biasa yang memanggil hooks**. `useScrolled` membungkus state scroll, listener, dan cleanup menjadi satu panggilan: `const scrolled = useScrolled()`, yang bisa dipakai di komponen mana pun.

Awalan `use*` memang bukan syarat teknis, tapi React DevTools dan ESLint membutuhkannya untuk mengenali fungsi itu sebagai hook.

## useMemo: cache untuk nilai turunan

`useMemo(fn, deps)` mengingat hasil `fn` dan hanya menghitung ulang kalau `deps` berubah.

```tsx
const itemIds = useMemo(() => items.map((i) => i.id), [items]);
```

*Dari `components/admin/links/LinkList.tsx`.*

Kenapa perlu? Karena `items.map(...)` menghasilkan **array baru di setiap render**. Array baru punya referensi berbeda, sehingga child yang menerimanya menganggap props berubah dan re-render dengan sia-sia. `useMemo` menjamin `itemIds` hanya dibuat ulang saat `items` benar-benar berubah.

Ini bukan soal kecepatan `map` (yang murah), melainkan **stabilitas referensi**. Hal ini penting saat nilai diteruskan ke `SortableContext` milik dnd-kit, atau dipakai sebagai dependency `useEffect` dan `useCallback` lain. Tanpa memo, effect bisa jalan terus-menerus karena dependency-nya "selalu baru".

Pola yang sama muncul di `AssetList.tsx` (`assetIds`), `AssetEditor.tsx` (`currentJson`), dan `FeaturesSection.tsx` (`kindFeatures`, `counts`).

## useCallback: cache untuk fungsi

`useCallback(fn, deps)` adalah `useMemo` untuk fungsi. Ia mengembalikan referensi fungsi yang sama antar render.

```tsx
const handleFile = useCallback(
  async (file: File) => { ... },
  [/* deps */]
);
```

*Dari `components/tools/pdf-compress/PdfCompressTool.tsx`.*

Fungsi `handleFile` diteruskan ke komponen anak (`CompressDropzone`). Tanpa `useCallback`, setiap render parent membuat fungsi baru, sehingga anak menganggap prop-nya berubah dan ikut re-render. Dengan `useCallback`, fungsi tetap "stabil" selama dependency-nya tidak berubah.

`SlowedReverbTool.tsx` dan `EightDTool.tsx` penuh dengan pola ini. Belasan handler (`handleFile`, `handlePitchTempo`, `handleDownload`, dan seterusnya) dibungkus `useCallback` karena semuanya diteruskan ke child controls.

> **Jujur saja:** `useCallback` dan `useMemo` tidak otomatis membuat kode lebih cepat. Lakukan profiling dulu, karena untuk komponen kecil, overhead memo bisa lebih besar daripada manfaatnya. Di repo ini keduanya dipakai di tempat yang tepat: untuk nilai yang diteruskan ke child atau dipakai sebagai dependency.

## Kesimpulan

Konsep-konsep ini saling melengkapi:

- **Komponen** memecah UI menjadi fungsi.
- **Props** mengalirkan data ke bawah.
- **State** mengingat kondisi interaktif.
- **Effects** menjembatani komponen ke dunia luar, seperti timer, audio engine, dan event listener.
- **Memo dan callback** menjaga referensi tetap stabil supaya React tidak bekerja sia-sia.

Level 1 belum selesai, karena masih ada TypeScript, Tailwind/shadcn, dan animasi. Tapi fondasi React-nya sudah lengkap. Dari sini, semua yang tersisa adalah pendalaman.

**Selanjutnya:** kita lanjut ke topik Level 1 berikutnya, yaitu TypeScript, dan melihat bagaimana tipe menjaga semua komponen ini tetap aman.