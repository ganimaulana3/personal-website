<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : dnd-kit-sortable-lists
  Title      : One Drag-and-Drop Pattern, Seven Admin Lists — @dnd-kit in Practice
  Excerpt    : How the admin panel reuses the same @dnd-kit sortable recipe across timeline, assets, links, skills, taxonomy, and project sections — sensors, collision detection, drag handles, reorder persistence via sortOrder, and the honest cost of copy-pasted boilerplate.
  Category   : case-study
  Tags       : dnd-kit, react, nextjs, drag-and-drop, admin, architecture
  Related    : none (admin infrastructure, no related tool)
  SEO title  : @dnd-kit Sortable Lists: One Pattern Across Seven Admin Screens
  SEO desc   : A case study on reusing a single @dnd-kit sortable pattern across seven admin lists: sensors, handles, collision detection, and persisting order with sortOrder.
-->

The admin panel has seven lists you can drag to reorder: timeline items, assets, links, skills, taxonomy groups, project features, and project media. They all feel identical — grab the handle, drop, order saved — because they all run the same ~40-line `@dnd-kit` recipe. This article breaks down that recipe and the persistence layer behind it.

## Why @dnd-kit

The alternatives were worse for this use case:

- **HTML5 drag-and-drop API** — no keyboard support, inconsistent across browsers, painful styling.
- **`react-beautiful-dnd`** — unmaintained (archived by Atlassian).
- **`@dnd-kit`** — actively maintained, headless (you style everything), first-class keyboard sensor for accessibility, framework-agnostic core.

Headless is the right trade for an admin panel: the lists have very different card designs (a timeline card with a rail and locale badges is nothing like a media thumbnail row), so a batteries-included sortable would fight the design. `@dnd-kit` gives you the mechanics — sensors, collision detection, transforms — and you keep the markup.

## The Recipe, Piece by Piece

Every list composes the same four parts.

### 1. Sensors: Pointer + Keyboard, With a Distance Gate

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

Two details matter:

- **`distance: 6`** — the drag doesn't start until the pointer moves 6px. Without it, every click on the card would feel like the start of a drag; with it, clicks pass through to the card's `onSelect` normally. This is the difference between "draggable" and "annoying."
- **`KeyboardSensor` + `sortableKeyboardCoordinates`** — spacebar to lift, arrow keys to move, spacebar to drop. Admin users live on keyboards; drag-only UIs are a real accessibility failure.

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

- **`closestCenter`** — picks the sortable item whose center is nearest the dragged item's center. Simple and correct for vertical lists.
- **`verticalListSortingStrategy`** — tells sortable items how to translate during drag: shift siblings down/up to make a gap, rather than every item sliding uniformly.
- **`itemIds`** is a `useMemo`'d array of string IDs — `SortableContext` needs the ordered ID list, and memoizing prevents a new array identity every render from resetting dnd-kit's internal state.

### 3. `useSortable` Per Item, Listeners on the Handle Only

```tsx
const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
  useSortable({ id: item.id });

<div ref={setNodeRef}
     style={{ transform: CSS.Transform.toString(transform), transition }}>
  <button {...attributes} {...listeners} aria-label="Seret untuk mengubah urutan">
    <GripVertical />
  </button>
  {/* rest of the card is normal clickable content */}
</div>
```

The critical choice: **`listeners` go on the drag handle button, not the card.** If the whole card were draggable, clicking to select/edit would fight the drag sensor. Putting listeners on a small `GripVertical` handle means the card body stays a normal click target — select, toggle, expand all keep working. `attributes` (role, tabIndex, aria-roledescription) ride along so the handle is keyboard-operable.

`CSS.Transform.toString(transform)` applies the live position; `transition` smooths the sibling shift. `isDragging` gets a `z-10 opacity-80 shadow-lg` treatment so the dragged card floats above its siblings.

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

Three guards before touching state:

- **`!over`** — drag ended over nothing (e.g., dropped outside the list).
- **`active.id === over.id`** — dropped back where it started; no-op.
- **`indexOf === -1`** — stale ID that isn't in the current list (item deleted mid-drag); bail instead of corrupting order.

The move itself is a manual `splice` — functionally `arrayMove` from `@dnd-kit/sortable`, inlined because it's three lines and avoids importing another utility. Then `onReorder(orderedIds)` hands the full new ID order upward.

## Persistence: `orderedIds` → `sortOrder` in One Transaction

The list component doesn't know about the database. The parent calls a server action with the ordered IDs; the action rewrites `sortOrder` for every row:

```ts
await prisma.$transaction(
  orderedIds.map((id, index) =>
    prisma.timelineItem.updateMany({
      where: { id, type: category.slug },
      data: { sortOrder: index },
    })
  )
);
revalidatePath("/timeline"); // or the relevant path
```

Why this shape:

- **The client sends IDs, not objects.** No risk of a tampered client submitting crafted `sortOrder` values or extra fields — the server derives position from array index.
- **`updateMany` inside `$transaction`** — all rows update atomically; a failure mid-reorder doesn't leave half the list shuffled.
- **Index *is* the order.** `sortOrder = index` means there's no gap arithmetic, no fractional positioning, no "what if two items share a sortOrder" — the array position is the single source of truth.
- **`revalidatePath` after commit** — public pages re-render with the new order on next request.

## Where It's Used

The same recipe appears in:

| List | File | Notes |
|---|---|---|
| Timeline items | `components/admin/timeline/TimelineList.tsx` | Per-category (`type` param scopes the reorder) |
| Assets | `components/admin/assets/AssetList.tsx` | Same card pattern |
| Links | `components/admin/links/LinkList.tsx` | Adds an active toggle on the card |
| Skills | `components/admin/skills/SkillList.tsx` | — |
| Taxonomy groups | `components/admin/skills/TaxonomyManagerSheet.tsx` | Nested inside a sheet |
| Project features | `components/admin/projects/FeaturesSection.tsx` | Drag within a dynamic-category section |
| Project media | `components/admin/projects/MediaSection.tsx` | Thumbnail rows |
| PDF merge queue | `components/tools/pdf-merge/PdfFileList.tsx` | Same mechanics, public-facing tool — order = merge order |

## Honest Trade-Offs

- **The recipe is duplicated, not abstracted.** Seven copies of the sensor/context/drag-end boilerplate. It works because each list's card markup differs enough that a shared `SortableList<T>` wrapper would need heavy render-prop gymnastics — but ~40 lines × 7 is real duplication. A middle ground (a `useSortableList(ids, onReorder)` hook for just the DndContext plumbing) is the obvious refactor if an eighth list appears.
- **Reorder is server-round-trip, not optimistic.** `onReorder` awaits a server action; during the request the UI shows old positions until revalidation. For admin lists this is imperceptible, but it's a deliberate simplicity choice — no local order state to reconcile.
- **No drag overlay.** The dragged card translates in place (`transform`) rather than rendering a floating duplicate via `DragOverlay`. Simpler, but the dragged element squishes siblings in real time — which is exactly what `verticalListSortingStrategy` is for, so it still feels right.
- **`closestCenter` isn't perfect for wildly different item heights** — fine for uniform cards, could mis-pick on mixed-size rows. None of the current lists have that problem.

## Closing

The lesson isn't "use @dnd-kit" — it's that **a well-chosen primitive plus a repeated recipe beats a premature abstraction**. The four moving parts (sensors with a distance gate, sortable context, handle-scoped listeners, guarded index splice) are small enough to copy correctly and different enough per list that a shared component would leak abstraction. And on the server side, the reorder contract is beautifully boring: send ordered IDs, write `sortOrder = index` in a transaction, revalidate. Boring is what you want for the thing that decides what order your whole site renders in.
