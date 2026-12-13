<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : dnd-kit-sortable-lists
  Title      : Satu Pola Drag-and-Drop, Tujuh List Admin — @dnd-kit dalam Praktik
  Excerpt    : Bagaimana panel admin memakai resep sortable @dnd-kit yang sama di timeline, assets, links, skills, taxonomy, dan section project — sensors, collision detection, drag handle, persistensi reorder via sortOrder, dan biaya jujur boilerplate copy-paste.
  Category   : case-study
  Tags       : dnd-kit, react, nextjs, drag-and-drop, admin, architecture
  Related    : none (infrastruktur admin, tidak ada related tool)
  SEO title  : List Sortable @dnd-kit: Satu Pola di Tujuh Layar Admin
  SEO desc   : Studi kasus memakai ulang satu pola sortable @dnd-kit di tujuh list admin: sensors, handle, collision detection, dan persistensi urutan dengan sortOrder.
-->

Panel admin punya tujuh list yang bisa di-drag untuk mengubah urutan: item timeline, assets, links, skills, grup taxonomy, fitur project, dan media project. Semuanya terasa identik — pegang handle, lepas, urutan tersimpan — karena semuanya menjalankan resep `@dnd-kit` ~40 baris yang sama. Artikel ini membedah resep itu dan lapisan persistensi di belakangnya.

## Kenapa @dnd-kit

Alternatifnya lebih buruk untuk kasus ini:

- **HTML5 drag-and-drop API** — tanpa dukungan keyboard, inkonsisten antar browser, styling menyakitkan.
- **`react-beautiful-dnd`** — tidak terawat (diarsipkan Atlassian).
- **`@dnd-kit`** — terawat aktif, headless (Anda yang styling semua), keyboard sensor first-class untuk aksesibilitas, core framework-agnostic.

Headless adalah trade yang tepat untuk panel admin: list-list itu punya desain kartu yang sangat berbeda (kartu timeline dengan rail dan badge locale sama sekali bukan baris thumbnail media), jadi sortable batteries-included akan bertarung dengan desain. `@dnd-kit` memberi mekaniknya — sensors, collision detection, transform — dan markup tetap milik Anda.

## Resepnya, Per Bagian

Setiap list menyusun empat bagian yang sama.

### 1. Sensors: Pointer + Keyboard, dengan Distance Gate

```ts
const sensors = useSensors(
  useSensor(PointerSensor, {
    activationConstraint: { distance: 6 },
  }),
  useSensor(KeyboardSensor, {
    coordinateGetter: sortableKeyboardCoordinates,
  })
);
```

Dua detail penting:

- **`distance: 6`** — drag tidak mulai sampai pointer bergerak 6px. Tanpa itu, setiap klik di kartu akan terasa seperti awal drag; dengan itu, klik lolos normal ke `onSelect` kartu. Ini bedanya antara "bisa di-drag" dan "menyebalkan."
- **`KeyboardSensor` + `sortableKeyboardCoordinates`** — spasi untuk mengangkat, panah untuk memindah, spasi untuk meletakkan. User admin hidup di keyboard; UI drag-saja adalah kegagalan aksesibilitas nyata.

### 2. `DndContext` + `SortableContext`

```tsx
<DndContext
  sensors={sensors}
  collisionDetection={closestCenter}
  onDragEnd={handleDragEnd}
>
  <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
    {items.map((item) => <SortableCard key={item.id} ... />)}
  </SortableContext>
</DndContext>
```

- **`closestCenter`** — memilih item sortable yang pusatnya terdekat dengan pusat item yang di-drag. Sederhana dan benar untuk list vertikal.
- **`verticalListSortingStrategy`** — memberi tahu item sortable cara bertranslasi saat drag: menggeser sibling ke bawah/atas untuk membuat celah, bukan semua item bergeser seragam.
- **`itemIds`** adalah array ID string yang di-`useMemo` — `SortableContext` butuh daftar ID terurut, dan memoize mencegah identitas array baru setiap render mereset state internal dnd-kit.

### 3. `useSortable` per Item, Listeners Hanya di Handle

```tsx
const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
  useSortable({ id: item.id });

<div ref={setNodeRef}
     style={{ transform: CSS.Transform.toString(transform), transition }}>
  <button {...attributes} {...listeners} aria-label="Seret untuk mengubah urutan">
    <GripVertical />
  </button>
  {/* sisa kartu adalah konten klik normal */}
</div>
```

Pilihan kritisnya: **`listeners` dipasang di tombol handle drag, bukan di kartu.** Kalau seluruh kartu yang draggable, klik untuk select/edit akan bertarung dengan drag sensor. Meletakkan listeners di handle `GripVertical` kecil berarti body kartu tetap target klik normal — select, toggle, expand semua tetap jalan. `attributes` (role, tabIndex, aria-roledescription) ikut serta agar handle bisa dioperasikan keyboard.

`CSS.Transform.toString(transform)` menerapkan posisi live; `transition` menghaluskan pergeseran sibling. `isDragging` mendapat treatment `z-10 opacity-80 shadow-lg` agar kartu yang di-drag melayang di atas siblingnya.

### 4. `handleDragEnd`: Guard, Index, Splice, Persist

```ts
function handleDragEnd(event: DragEndEvent) {
  const { active, over } = event;
  if (!over || active.id === over.id) return;

  const oldIndex = itemIds.indexOf(String(active.id));
  const newIndex = itemIds.indexOf(String(over.id));
  if (oldIndex === -1 || newIndex === -1) return;

  const next = [...itemIds];
  next.splice(newIndex, 0, next.splice(oldIndex, 1)[0]);
  onReorder(next);
}
```

Tiga guard sebelum menyentuh state:

- **`!over`** — drag berakhir di atas tidak ada apa-apa (mis. dilepas di luar list).
- **`active.id === over.id`** — dilepas kembali ke posisi semula; no-op.
- **`indexOf === -1`** — ID basi yang tidak ada di list saat ini (item dihapus saat drag); mundur alih-alih merusak urutan.

Pemindahannya sendiri adalah `splice` manual — secara fungsi `arrayMove` dari `@dnd-kit/sortable`, di-inline karena tiga baris dan menghindari import utilitas lain. Lalu `onReorder(orderedIds)` menyerahkan urutan ID baru secara utuh ke atas.

## Persistensi: `orderedIds` → `sortOrder` dalam Satu Transaksi

Komponen list tidak tahu apa-apa soal database. Parent memanggil server action dengan ID terurut; action menulis ulang `sortOrder` untuk setiap baris:

```ts
await prisma.$transaction(
  orderedIds.map((id, index) =>
    prisma.timelineItem.updateMany({
      where: { id, type: category.slug },
      data: { sortOrder: index },
    })
  )
);
revalidatePath("/timeline"); // atau path yang relevan
```

Kenapa bentuk ini:

- **Klien mengirim ID, bukan objek.** Tidak ada risiko klien nakal mengirim nilai `sortOrder` karangan atau field ekstra — server menurunkan posisi dari index array.
- **`updateMany` di dalam `$transaction`** — semua baris update atomik; kegagalan di tengah reorder tidak meninggalkan setengah list teracak.
- **Index <em>adalah</em> urutannya.** `sortOrder = index` berarti tidak ada aritmatika celah, tidak ada posisi fraksional, tidak ada "bagaimana kalau dua item punya sortOrder sama" — posisi array adalah satu-satunya sumber kebenaran.
- **`revalidatePath` setelah commit** — halaman publik render ulang dengan urutan baru pada request berikutnya.

## Di Mana Dipakai

Resep yang sama muncul di:

| List | File | Catatan |
|---|---|---|
| Item timeline | `components/admin/timeline/TimelineList.tsx` | Per-kategori (param `type` membatasi reorder) |
| Assets | `components/admin/assets/AssetList.tsx` | Pola kartu yang sama |
| Links | `components/admin/links/LinkList.tsx` | Tambahan toggle aktif di kartu |
| Skills | `components/admin/skills/SkillList.tsx` | — |
| Grup taxonomy | `components/admin/skills/TaxonomyManagerSheet.tsx` | Bersarang di dalam sheet |
| Fitur project | `components/admin/projects/FeaturesSection.tsx` | Drag di dalam section kategori dinamis |
| Media project | `components/admin/projects/MediaSection.tsx` | Baris thumbnail |
| Antrean PDF merge | `components/tools/pdf-merge/PdfFileList.tsx` | Mekanik sama, tool publik — urutan = urutan merge |

## Trade-off yang Jujur

- **Resepnya diduplikasi, bukan diabstraksikan.** Tujuh salinan boilerplate sensor/context/drag-end. Ia bekerja karena markup kartu tiap list cukup berbeda sehingga wrapper `SortableList<T>` bersama akan butuh render-prop gymnastics berat — tapi ~40 baris × 7 adalah duplikasi nyata. Jalan tengah (hook `useSortableList(ids, onReorder)` untuk plumbing DndContext saja) adalah refactor yang jelas kalau list kedelapan muncul.
- **Reorder adalah server-round-trip, bukan optimistis.** `onReorder` menunggu server action; selama request UI menampilkan posisi lama sampai revalidasi. Untuk list admin ini tidak terasa, tapi ini pilihan kesederhanaan yang disengaja — tidak ada state urutan lokal untuk direkonsiliasi.
- **Tanpa drag overlay.** Kartu yang di-drag bertranslasi di tempat (`transform`) alih-alih merender duplikat melayang via `DragOverlay`. Lebih sederhana, tapi elemen yang di-drag menekan sibling secara real-time — yang justru adalah fungsi `verticalListSortingStrategy`, jadi tetap terasa benar.
- **`closestCenter` tidak sempurna untuk tinggi item yang sangat beda** — fine untuk kartu seragam, bisa salah pilih di baris campuran. Tidak ada list saat ini yang punya masalah itu.

## Penutup

Pelajarannya bukan "pakai @dnd-kit" — melainkan bahwa **primitif yang dipilih baik plus resep yang diulang mengalahkan abstraksi prematur**. Empat bagian bergerak (sensors dengan distance gate, sortable context, listeners scoped ke handle, splice index yang di-guard) cukup kecil untuk disalin dengan benar dan cukup berbeda per list sehingga komponen bersama akan membocorkan abstraksi. Dan di sisi server, kontrak reorder-nya indah karena membosankan: kirim ID terurut, tulis `sortOrder = index` dalam transaksi, revalidate. Membosankan adalah yang Anda mau untuk hal yang menentukan urutan render seluruh situs.
