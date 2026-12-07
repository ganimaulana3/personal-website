"use client";

import { useState } from "react";
import { Package, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { AssetData } from "@/lib/assets";
import {
  createAssetAction,
  deleteAssetAction,
  reorderAssetAction,
  setAssetActiveAction,
} from "@/app/admin/(dashboard)/assets/actions";
import { AssetList } from "./AssetList";
import { AssetEditor } from "./AssetEditor";

function sortAssets(items: AssetData[]): AssetData[] {
  return [...items].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id)
  );
}

export function AssetsManager({ initialAssets }: { initialAssets: AssetData[] }) {
  const [assets, setAssets] = useState<AssetData[]>(() =>
    sortAssets(initialAssets)
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const visibleAssets = sortAssets(assets);
  const selectedAsset = assets.find((a) => a.id === selectedId) ?? null;

  async function handleAdd() {
    setIsCreating(true);
    setActionError(null);
    const res = await createAssetAction();
    setIsCreating(false);
    if (!res.ok) {
      setActionError(res.error);
      return;
    }
    setAssets((prev) => sortAssets([...prev, res.asset]));
    setSelectedId(res.asset.id);
  }

  function handleSaved(saved: AssetData) {
    setAssets((prev) =>
      sortAssets(prev.map((a) => (a.id === saved.id ? saved : a)))
    );
  }

  async function handleDeleted(id: string) {
    const res = await deleteAssetAction(id);
    if (!res.ok) {
      setActionError(res.error);
      return;
    }
    setAssets((prev) => prev.filter((a) => a.id !== id));
    setSelectedId((prev) => {
      if (prev !== id) return prev;
      const rest = assets.filter((a) => a.id !== id);
      return rest[0]?.id ?? null;
    });
  }

  async function handleToggleActive(id: string, value: boolean) {
    const snapshot = assets;
    setAssets((prev) =>
      prev.map((a) => (a.id === id ? { ...a, isActive: value } : a))
    );

    const res = await setAssetActiveAction(id, value);
    if (!res.ok) {
      setAssets(snapshot);
      setActionError(res.error);
    }
  }

  function handleReorder(orderedIds: string[]) {
    const snapshot = assets;
    const orderMap = new Map(orderedIds.map((id, index) => [id, index]));

    setAssets((prev) =>
      sortAssets(
        prev.map((a) =>
          orderMap.has(a.id) ? { ...a, sortOrder: orderMap.get(a.id)! } : a
        )
      )
    );

    reorderAssetAction(orderedIds).then((res) => {
      if (!res.ok) {
        setAssets(snapshot);
        setActionError(res.error);
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Package className="size-4" />
          {assets.length} aset — tampil di halaman /assets
        </div>

        <Button onClick={handleAdd} disabled={isCreating}>
          <Plus />
          {isCreating ? "Menambahkan…" : "Add Asset"}
        </Button>
      </div>

      {actionError && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {actionError}
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[400px_minmax(0,1fr)]">
        <AssetList
          assets={visibleAssets}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onReorder={handleReorder}
          onToggleActive={handleToggleActive}
        />

        {selectedAsset ? (
          <AssetEditor
            key={selectedAsset.id}
            asset={selectedAsset}
            onSaved={handleSaved}
            onDeleted={handleDeleted}
          />
        ) : (
          <Card className="border-dashed">
            <CardHeader>
              <CardTitle>Pilih aset untuk diedit</CardTitle>
              <CardDescription>
                Pilih salah satu aset di daftar, atau tekan &quot;Add Asset&quot;
                untuk membuat preset, footage, atau audio baru.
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
