"use client";

import { useState } from "react";
import { Briefcase, GraduationCap, Plus } from "lucide-react";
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
  TIMELINE_TYPES,
  type TimelineItemData,
  type TimelineType,
} from "@/lib/timeline";
import {
  createTimelineItemAction,
  deleteTimelineItemAction,
  reorderTimelineItemsAction,
} from "@/app/admin/(dashboard)/timeline/actions";
import { TimelineList } from "./TimelineList";
import { TimelineEditor } from "./TimelineEditor";

const TYPE_META: Record<
  TimelineType,
  { label: string; icon: React.ReactNode }
> = {
  career: { label: "Career", icon: <Briefcase className="size-4" /> },
  education: { label: "Education", icon: <GraduationCap className="size-4" /> },
};

function sortItems(items: TimelineItemData[]): TimelineItemData[] {
  return [...items].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id)
  );
}

export function TimelineManager({ initialItems }: { initialItems: TimelineItemData[] }) {
  const [items, setItems] = useState<TimelineItemData[]>(() =>
    sortItems(initialItems)
  );
  const [activeType, setActiveType] = useState<TimelineType>("career");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const visibleItems = sortItems(items.filter((i) => i.type === activeType));
  const selectedItem = items.find((i) => i.id === selectedId) ?? null;

  const counts = TIMELINE_TYPES.reduce(
    (acc, type) => {
      acc[type] = items.filter((i) => i.type === type).length;
      return acc;
    },
    {} as Record<TimelineType, number>
  );

  async function handleAdd() {
    setIsCreating(true);
    setActionError(null);
    const res = await createTimelineItemAction(activeType);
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
    if (saved.type !== activeType) setActiveType(saved.type);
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
      const rest = items.filter((i) => i.id !== id && i.type === activeType);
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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={activeType}
          onValueChange={(v) => setActiveType(v as TimelineType)}
        >
          <TabsList>
            {TIMELINE_TYPES.map((type) => (
              <TabsTrigger key={type} value={type} className="gap-2">
                {TYPE_META[type].icon}
                {TYPE_META[type].label}
                <span className="rounded-full bg-muted px-1.5 text-[10px] font-semibold text-muted-foreground">
                  {counts[type]}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <Button onClick={handleAdd} disabled={isCreating}>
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
          type={activeType}
          items={visibleItems}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onReorder={handleReorder}
        />

        {selectedItem ? (
          <TimelineEditor
            key={selectedItem.id}
            item={selectedItem}
            onSaved={handleSaved}
            onDeleted={handleDeleted}
          />
        ) : (
          <Card className="border-dashed">
            <CardHeader>
              <CardTitle>Pilih item untuk diedit</CardTitle>
              <CardDescription>
                Pilih salah satu item di daftar, atau tekan &quot;Add Item&quot;
                untuk membuat entri {TYPE_META[activeType].label.toLowerCase()}{" "}
                baru.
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
    </div>
  );
}
