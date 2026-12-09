"use client";

import { useState } from "react";
import { Plus, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DEFAULT_TIMELINE_LOCALE,
  resolveCategoryLabel,
  type TimelineCategoryData,
  type TimelineItemData,
  type TimelineType,
} from "@/lib/timeline";
import { getTimelineIcon } from "@/lib/timeline-icons";
import {
  createTimelineItemAction,
  deleteTimelineItemAction,
  reorderTimelineItemsAction,
} from "@/app/admin/(dashboard)/timeline/actions";
import { TimelineList } from "./TimelineList";
import { TimelineEditor } from "./TimelineEditor";
import { CategoryManagerDialog } from "./CategoryManagerDialog";

function sortItems(items: TimelineItemData[]): TimelineItemData[] {
  return [...items].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id)
  );
}

function sortCategories(
  categories: TimelineCategoryData[]
): TimelineCategoryData[] {
  return [...categories].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id)
  );
}

export function TimelineManager({
  initialItems,
  initialCategories,
}: {
  initialItems: TimelineItemData[];
  initialCategories: TimelineCategoryData[];
}) {
  const [categories, setCategories] = useState<TimelineCategoryData[]>(() =>
    sortCategories(initialCategories)
  );
  const [items, setItems] = useState<TimelineItemData[]>(() =>
    sortItems(initialItems)
  );
  const [activeType, setActiveType] = useState<TimelineType>(
    () => initialCategories[0]?.slug ?? "career"
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);

  const activeCategory =
    categories.find((c) => c.slug === activeType) ?? categories[0];
  const resolvedActiveType = activeCategory?.slug ?? activeType;

  const visibleItems = sortItems(
    items.filter((i) => i.type === resolvedActiveType)
  );
  const selectedItem = items.find((i) => i.id === selectedId) ?? null;

  const counts = categories.reduce(
    (acc, cat) => {
      acc[cat.slug] = items.filter((i) => i.type === cat.slug).length;
      return acc;
    },
    {} as Record<string, number>
  );

  async function handleAdd() {
    if (!resolvedActiveType) return;
    setIsCreating(true);
    setActionError(null);
    const res = await createTimelineItemAction(resolvedActiveType);
    setIsCreating(false);
    if (!res.ok) {
      setActionError(res.error);
      return;
    }
    setItems((prev) => sortItems([...prev, res.item]));
    setSelectedId(res.item.id);
  }

  function handleSaved(saved: TimelineItemData) {
    setItems((prev) =>
      sortItems(prev.map((i) => (i.id === saved.id ? saved : i)))
    );
    // Item pindah kategori → ikut pindahkan tab aktif agar tetap terlihat
    if (saved.type !== resolvedActiveType) setActiveType(saved.type);
  }

  async function handleDeleted(id: string) {
    const res = await deleteTimelineItemAction(id);
    if (!res.ok) {
      setActionError(res.error);
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== id));
    setSelectedId((prev) => {
      if (prev !== id) return prev;
      const rest = items.filter(
        (i) => i.id !== id && i.type === resolvedActiveType
      );
      return rest[0]?.id ?? null;
    });
  }

  function handleReorder(type: TimelineType, orderedIds: string[]) {
    const snapshot = items;
    const orderMap = new Map(orderedIds.map((id, index) => [id, index]));

    // Optimistic: sortOrder lokal = index baru
    setItems((prev) =>
      sortItems(
        prev.map((i) =>
          orderMap.has(i.id) ? { ...i, sortOrder: orderMap.get(i.id)! } : i
        )
      )
    );

    reorderTimelineItemsAction(type, orderedIds).then((res) => {
      if (!res.ok) {
        setItems(snapshot);
        setActionError(res.error);
      }
    });
  }

  function handleCategoriesChange(next: TimelineCategoryData[]) {
    const sorted = sortCategories(next);
    setCategories(sorted);
    if (sorted.length > 0 && !sorted.some((c) => c.slug === activeType)) {
      setActiveType(sorted[0].slug);
    }
  }

  function handleCategoryRenamed(oldSlug: string, newSlug: string) {
    setItems((prev) =>
      prev.map((item) =>
        item.type === oldSlug ? { ...item, type: newSlug } : item
      )
    );
    if (activeType === oldSlug) {
      setActiveType(newSlug);
    }
  }

  const activeCategoryLabel = activeCategory
    ? resolveCategoryLabel(activeCategory, DEFAULT_TIMELINE_LOCALE)
    : resolvedActiveType;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Tabs value={resolvedActiveType} onValueChange={setActiveType}>
            <TabsList className="flex-wrap">
              {categories.map((cat) => {
                const Icon = getTimelineIcon(cat.icon);
                const label = resolveCategoryLabel(cat, DEFAULT_TIMELINE_LOCALE);
                return (
                  <TabsTrigger key={cat.id} value={cat.slug} className="gap-2">
                    <Icon className="size-4" />
                    {label}
                    <span className="rounded-full bg-muted px-1.5 text-[10px] font-semibold text-muted-foreground">
                      {counts[cat.slug] ?? 0}
                    </span>
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setCategoryDialogOpen(true)}
          >
            <Settings2 className="size-4" />
            Kategori
          </Button>
        </div>

        <Button
          onClick={handleAdd}
          disabled={isCreating || categories.length === 0}
        >
          <Plus />
          {isCreating ? "Menambahkan…" : "Add Item"}
        </Button>
      </div>

      {actionError && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {actionError}
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[400px_minmax(0,1fr)]">
        <TimelineList
          type={resolvedActiveType}
          items={visibleItems}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onReorder={handleReorder}
        />

        {selectedItem ? (
          <TimelineEditor
            key={selectedItem.id}
            item={selectedItem}
            categories={categories}
            onSaved={handleSaved}
            onDeleted={handleDeleted}
          />
        ) : (
          <Card className="border-dashed">
            <CardHeader>
              <CardTitle>Pilih item untuk diedit</CardTitle>
              <CardDescription>
                Pilih salah satu item di daftar, atau tekan &quot;Add Item&quot;
                untuk membuat entri {activeCategoryLabel.toLowerCase()} baru.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-20 rounded-lg" />
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <CategoryManagerDialog
        open={categoryDialogOpen}
        onOpenChange={setCategoryDialogOpen}
        categories={categories}
        itemCounts={counts}
        onCategoriesChange={handleCategoriesChange}
        onCategoryRenamed={handleCategoryRenamed}
      />
    </div>
  );
}
