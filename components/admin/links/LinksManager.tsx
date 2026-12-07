"use client";

import { useState } from "react";
import { Link2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { LinkItemData } from "@/lib/links";
import {
  createLinkItemAction,
  deleteLinkItemAction,
  reorderLinkItemsAction,
  setLinkItemActiveAction,
} from "@/app/admin/(dashboard)/links/actions";
import { LinkList } from "./LinkList";
import { LinkEditor } from "./LinkEditor";

function sortItems(items: LinkItemData[]): LinkItemData[] {
  return [...items].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id)
  );
}

export function LinksManager({ initialItems }: { initialItems: LinkItemData[] }) {
  const [items, setItems] = useState<LinkItemData[]>(() =>
    sortItems(initialItems)
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const visibleItems = sortItems(items);
  const selectedItem = items.find((i) => i.id === selectedId) ?? null;

  async function handleAdd() {
    setIsCreating(true);
    setActionError(null);
    const res = await createLinkItemAction();
    setIsCreating(false);
    if (!res.ok) {
      setActionError(res.error);
      return;
    }
    setItems((prev) => sortItems([...prev, res.item]));
    setSelectedId(res.item.id);
  }

  function handleSaved(saved: LinkItemData) {
    setItems((prev) =>
      sortItems(prev.map((i) => (i.id === saved.id ? saved : i)))
    );
  }

  async function handleDeleted(id: string) {
    const res = await deleteLinkItemAction(id);
    if (!res.ok) {
      setActionError(res.error);
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== id));
    setSelectedId((prev) => {
      if (prev !== id) return prev;
      const rest = items.filter((i) => i.id !== id);
      return rest[0]?.id ?? null;
    });
  }

  async function handleToggleActive(id: string, value: boolean) {
    const snapshot = items;
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, isActive: value } : i))
    );

    const res = await setLinkItemActiveAction(id, value);
    if (!res.ok) {
      setItems(snapshot);
      setActionError(res.error);
    }
  }

  function handleReorder(orderedIds: string[]) {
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

    reorderLinkItemsAction(orderedIds).then((res) => {
      if (!res.ok) {
        setItems(snapshot);
        setActionError(res.error);
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link2 className="size-4" />
          {items.length} link — tampil di halaman /links
        </div>

        <Button onClick={handleAdd} disabled={isCreating}>
          <Plus />
          {isCreating ? "Menambahkan…" : "Add Link"}
        </Button>
      </div>

      {actionError && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {actionError}
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[400px_minmax(0,1fr)]">
        <LinkList
          items={visibleItems}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onReorder={handleReorder}
          onToggleActive={handleToggleActive}
        />

        {selectedItem ? (
          <LinkEditor
            key={selectedItem.id}
            item={selectedItem}
            onSaved={handleSaved}
            onDeleted={handleDeleted}
          />
        ) : (
          <Card className="border-dashed">
            <CardHeader>
              <CardTitle>Pilih link untuk diedit</CardTitle>
              <CardDescription>
                Pilih salah satu link di daftar, atau tekan &quot;Add Link&quot;
                untuk membuat tautan baru.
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
