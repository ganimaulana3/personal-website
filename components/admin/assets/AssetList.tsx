"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { AudioLines, Clapperboard, ExternalLink, GripVertical, Sparkles } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { cn } from "cn";
import {
  formatFileSize,
  resolveAssetText,
  DEFAULT_ASSET_LOCALE,
  type AssetData,
  type AssetType,
} from "@/lib/assets";

const TYPE_ICONS: Record<AssetType, typeof Sparkles> = {
  preset: Sparkles,
  footage: Clapperboard,
  audio: AudioLines,
};

const TYPE_LABELS: Record<AssetType, string> = {
  preset: "Preset",
  footage: "Footage",
  audio: "Audio",
};

function SortableCard({
  asset,
  selected,
  onSelect,
  onToggleActive,
}: {
  asset: AssetData;
  selected: boolean;
  onSelect: () => void;
  onToggleActive: (value: boolean) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: asset.id });

  const [isHovered, setIsHovered] = useState(false);
  const { title } = resolveAssetText(asset, DEFAULT_ASSET_LOCALE);
  const TypeIcon = TYPE_ICONS[asset.type];
  const size = formatFileSize(asset.fileSize);

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "group relative rounded-lg border bg-card p-3 transition-colors",
        selected
          ? "border-primary/60 ring-1 ring-primary/30"
          : "hover:border-foreground/20",
        !asset.isActive && "opacity-60",
        isDragging && "z-10 opacity-80 shadow-lg"
      )}
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label="Seret untuk mengubah urutan"
          className={cn(
            "mt-0.5 shrink-0 cursor-grab rounded p-0.5 text-muted-foreground transition-opacity hover:bg-muted hover:text-foreground active:cursor-grabbing",
            isHovered || isDragging ? "opacity-100" : "opacity-40"
          )}
        >
          <GripVertical className="size-4" />
        </button>

        <button
          type="button"
          onClick={onSelect}
          className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 text-left"
        >
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <TypeIcon className="size-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-semibold">
                {title || "Untitled"}
              </span>
              <span className="shrink-0 text-[10px] text-muted-foreground/60">
                #{asset.sortOrder + 1}
              </span>
            </span>
            <span className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
              <ExternalLink className="size-3 shrink-0" />
              {TYPE_LABELS[asset.type]}
              {asset.category ? ` · ${asset.category}` : ""}
              {size ? ` · ${size}` : ""}
            </span>
          </span>
        </button>

        <span
          role="presentation"
          onClick={(e) => e.stopPropagation()}
          className="mt-1 shrink-0"
        >
          <Switch
            checked={asset.isActive}
            onCheckedChange={onToggleActive}
            aria-label={asset.isActive ? "Nonaktifkan aset" : "Aktifkan aset"}
          />
        </span>
      </div>
    </div>
  );
}

export function AssetList({
  assets,
  selectedId,
  onSelect,
  onReorder,
  onToggleActive,
}: {
  assets: AssetData[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onReorder: (orderedIds: string[]) => void;
  onToggleActive: (id: string, value: boolean) => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const assetIds = useMemo(() => assets.map((a) => a.id), [assets]);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = assetIds.indexOf(String(active.id));
    const newIndex = assetIds.indexOf(String(over.id));
    if (oldIndex === -1 || newIndex === -1) return;

    const next = [...assetIds];
    next.splice(newIndex, 0, next.splice(oldIndex, 1)[0]);
    onReorder(next);
  }

  if (assets.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
        Belum ada aset. Tekan &quot;Add Asset&quot; untuk menambahkan.
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={assetIds} strategy={verticalListSortingStrategy}>
        <div className="space-y-3">
          {assets.map((asset) => (
            <SortableCard
              key={asset.id}
              asset={asset}
              selected={asset.id === selectedId}
              onSelect={() => onSelect(asset.id)}
              onToggleActive={(v) => onToggleActive(asset.id, v)}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
