# Dynamic Timeline Categories — Implementation Plan

> Handoff plan untuk membuat tab filter journey dinamis (bisa add/edit/delete kategori via admin).
> Status: **plan disetujui, belum diimplementasi**.

## Tujuan

Saat ini tab filter di halaman journey hardcoded ke `career`/`education`. Ubah menjadi kategori dinamis yang dikelola lewat admin — user bisa menambah, mengedit (label terjemahan, icon, urutan, flag sertifikat), dan menghapus kategori.

## Keputusan Desain (sudah dikonfirmasi)

- **Delete kategori**: diblokir jika masih ada `TimelineItem` yang memakai slug kategori tsb — user harus memindahkan/menghapus item dulu.
- **Label kategori**: diterjemahkan per locale (`id`/`en`/`jp`) via model `TimelineCategoryTranslation`.
- **Icon**: dipilih dari whitelist Lucide icons di `lib/timeline-icons.ts` (bukan input bebas).
- **Backward compatibility**: `TimelineItem.type` tetap `String` berisi **slug kategori** — tidak ada perubahan skema pada item, hanya nilainya kini mereferensikan `TimelineCategory.slug`.
- **Seed**: migrasi harus men-seed kategori `career` dan `education` agar data existing tetap jalan.

## State Saat Ini (hardcoded)

### Prisma — `prisma/schema.prisma` (line ~203)

```prisma
model TimelineItem {
  id             String  @id @default(cuid())
  type           String  // "career" | "education" — dipakai JourneyContent tabs
  year           String
  title          String
  subtitle       String?
  description    String?
  certificateUrl String?
  sortOrder      Int     @default(0)
  translations   TimelineItemTranslation[]
}

model TimelineItemTranslation {
  id              String       @id @default(cuid())
  timelineItemId  String
  locale          String
  title           String?
  subtitle        String?
  description     String?
  timelineItem    TimelineItem @relation(fields: [timelineItemId], references: [id], onDelete: Cascade)
  @@unique([timelineItemId, locale])
}
```

### `lib/timeline.ts`

- `TimelineType = "career" | "education"` (line 3), `TIMELINE_TYPES` (line 5).
- `toTimelineType(value)` (line 57): coerce unknown → `"career"` — **harus diubah** agar tidak menelan slug kategori baru.
- `earliestTimelineYear(items, type)`, `getTimelinePreviewItems(items, type, locale)` menerima `TimelineType` literal.

### `lib/timeline-server.ts`

- `getTimelineItems()` (line 11): query `timelineItem.findMany({ include: { translations: true } })` dengan `cacheTag("timeline")` — perlu include kategori juga.
- `timelineItemsByType(items, type)` filter by type.

### Frontend journey

- `components/about/journey/JourneyContent.tsx`:
  - `JourneyCategory = 'experience' | 'education'` (line 22) — ID tab UI berbeda dari slug DB (`experience`→`career`).
  - `tabs` hardcoded (line 73-84): icon `Briefcase`/`GraduationCap`, label dari `dict.journey.filters.career/education`.
  - Mapping `dbType` (line 87) dan filter `i.type === dbType` (line 89).
  - Tombol sertifikat hanya muncul jika `currentTab === 'experience'` (line 189) — **ganti dengan flag `showCertificate` per kategori**.
- `app/(main)/about/journey/page.tsx`: `JourneyLoader` fetch `getTimelineItems()` lalu pass ke `JourneyContent`.
- `app/(main)/about/journey/detail/page.tsx` (line ~55-62): legacy URL format `?tab=experience|education&item=<index>` — perlu mapping slug → index baru.
- `components/about/journey/detail-journey/DetailContent.tsx` (line 34-36): `item.type === "career"` menentukan label career/education — perlu label dari kategori.

### Halaman home/about (preview cards)

- `components/home/HomeContent.tsx` (line ~75, ~383-392) dan `components/about/AboutContent.tsx` (line ~80, ~290-299): pakai `getTimelinePreviewItems(items, "career"|"education", ...)` + `earliestTimelineYear(items, "career")` + hardcode `dict.home.careerTitle`/`educationTitle`. Perlu diputuskan: iterasi semua kategori dinamis atau tetap 2 card fixed.
- `lib/chat/context.ts` juga mereferensikan timeline (perlu dicek saat implementasi).

### Admin

- `app/admin/(dashboard)/timeline/actions.ts`: `TIMELINE_TYPES.includes(...)` validasi di `createTimelineItemAction` (line 45), `saveTimelineItemAction` (line 87), `reorderTimelineItemsAction` (line 231). Semua fallback ke `"career"`.
- `app/admin/(dashboard)/timeline/types.ts`: `TimelineItemPayload.type: TimelineType`.
- `components/admin/timeline/TimelineManager.tsx`: `TYPE_META` hardcoded (line 28-34), tabs via `TIMELINE_TYPES` (line 126).
- `components/admin/timeline/TimelineEditor.tsx`: `TYPE_LABEL` (line 57-60), `<SelectItem value="career">`/`education` hardcoded (line 392-393).
- `components/admin/timeline/TimelineList.tsx`: props `type: TimelineType`.

## Rencana Implementasi

### 1. Prisma schema — model baru

```prisma
model TimelineCategory {
  id           String                      @id @default(cuid())
  slug         String                      @unique        // mis. "career", "portfolio"
  icon         String                                  // key di lib/timeline-icons.ts
  sortOrder    Int                         @default(0)
  showCertificate Boolean                  @default(false)
  items        TimelineItem[]
  translations TimelineCategoryTranslation[]
}

model TimelineCategoryTranslation {
  id         String           @id @default(cuid())
  categoryId String
  locale     String                                // "id" | "en" | "jp"
  label      String
  category   TimelineCategory @relation(fields: [categoryId], references: [id], onDelete: Cascade)
  @@unique([categoryId, locale])
}
```

Tambahkan relasi opsional di `TimelineItem`:

```prisma
category   TimelineCategory? @relation(fields: [categoryId], references: [id])
categoryId String?
```

> Alternatif lebih sederhana (tanpa relasi FK): tetap pakai `type String` sebagai slug dan join manual. FK lebih aman tapi perlu backfill `categoryId` saat migrasi. **Keputusan: pakai FK opsional `categoryId`, fallback ke `type` string untuk kompatibilitas** — atau cukup slug saja, pilih yang paling konsisten dengan codebase.

### 2. File baru

- `lib/timeline-icons.ts` — registry whitelist icon Lucide: `{ key, component }` mis. `briefcase`, `graduation-cap`, `rocket`, `code`, `palette`, `folder`, `award`, `globe`, dll.
- `lib/timeline-category.ts` (atau extend `lib/timeline.ts`) — types `TimelineCategoryData`, resolver label per locale (pola sama dengan `resolveTimelineText`), `getCategoryIcon(key)`, helper `categoriesBySlug`.
- `app/admin/(dashboard)/timeline/categories-actions.ts` — server actions CRUD kategori (`createCategoryAction`, `saveCategoryAction`, `deleteCategoryAction` dengan guard item count, `reorderCategoriesAction`). Ikuti pola `actions.ts` existing: `getCurrentUser()` auth check, `updateTag("timeline")` + `revalidatePath`.

### 3. File yang dimodifikasi

- `lib/timeline.ts`: `TimelineType` → `string` (atau hapus union); `TimelineItemData` tambah field `category`/`categorySlug`; update `toTimelineItemData`, `earliestTimelineYear`, `getTimelinePreviewItems` agar menerima slug string.
- `lib/timeline-server.ts`: `getTimelineItems` include `category` + `category.translations`; tambah `getTimelineCategories()` dengan cache tag sendiri (atau share tag `"timeline"`).
- `components/about/journey/JourneyContent.tsx`: tabs dari prop `categories`, icon dari registry, `showCertificate` per kategori menggantikan `currentTab === 'experience'`.
- `app/(main)/about/journey/page.tsx`: fetch categories + pass ke `JourneyContent`.
- `components/admin/timeline/*`: `TimelineManager` tabs dinamis dari categories; `TimelineEditor` select type dari categories + icon picker untuk kategori; `TimelineList` prop type jadi string.
- `app/admin/(dashboard)/timeline/actions.ts`: validasi `payload.type` terhadap slug kategori existing (dari DB), bukan `TIMELINE_TYPES` hardcoded.
- `app/admin/(dashboard)/timeline/types.ts`: `type` jadi `string`.
- `app/(main)/about/journey/detail/page.tsx` + `DetailContent.tsx`: resolve label kategori dari data, bukan hardcode dict.
- `components/home/HomeContent.tsx` + `components/about/AboutContent.tsx`: putuskan iterasi semua kategori untuk preview cards (grid dinamis) atau pertahankan perilaku existing.

### 4. Admin UI kategori

Tambahkan section/dialog di halaman `/admin/timeline` untuk CRUD kategori:
- Form: slug (auto-generate dari label, read-only setelah create atau editable dengan warning), icon picker (grid whitelist), sort order, toggle `showCertificate`, label per locale (id/en/jp) dengan pola fallback seperti item.
- Delete: disable + tooltip jika `items.length > 0`.

### 5. Migrasi & seed

- `npx prisma migrate dev` buat migration baru.
- Seed `career` (icon `briefcase`, label id="Karir"/en="Career"/jp=…) dan `education` (icon `graduation-cap`) agar data existing (`type` = "career"/"education") tetap resolve.
- Backfill `categoryId` untuk item existing jika pakai FK.

## Catatan Penting

- `AGENTS.md` project berisi aturan Next.js versi baru — baca `node_modules/next/dist/docs/` terkait sebelum menulis kode Next.js (server actions, caching `"use cache"`, `updateTag`).
- `getTimelineItems()` pakai `"use cache"` + `cacheTag("timeline")` — `getTimelineCategories()` harus ikut ter-invalidate saat kategori berubah (reuse tag yang sama paling aman).
- UI journey client component tidak boleh import Prisma generated client — pakai shared types seperti pola `TimelineItemRecord` saat ini.
- Locale yang tersedia: `id`, `en`, `jp` (`lib/i18n` → `locales`). Default locale timeline: `"id"` (`DEFAULT_TIMELINE_LOCALE`).
