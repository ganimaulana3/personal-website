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
import { GripVertical } from "lucide-react";
import { cn } from "cn";
import { locales } from "@/lib/i18n";
import {
  LOCALE_META,
  timelineLocaleStatus,
  type TimelineItemData,
  type TimelineLocaleStatus,
  type TimelineType,
} from "@/lib/timeline";

const STATUS_DOT: Record<TimelineLocaleStatus, string> = {
  complete: "bg-emerald-500",
  partial: "bg-amber-500",
  missing: "bg-muted-foreground/30",
};

function LocaleBadges({ item }: { item: TimelineItemData }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {locales.map((locale) => {
        const status = timelineLocaleStatus(item, locale);
        return (
          <span
            key={locale}
            title={`${LOCALE_META[locale].label}: ${
              status === "complete"
                ? "lengkap"
                : status === "partial"
                  ? "sebagian (fallback ke default)"
                  : "belum ada — fallback ke default"
            }`}
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[10px] font-semibold",
              status === "complete" &&
                "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
              status === "partial" &&
                "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
              status === "missing" &&
                "border-border text-muted-foreground"
            )}
          >
            <span className={cn("size-1.5 rounded-full", STATUS_DOT[status])} />
            {LOCALE_META[locale].code}
            {status === "complete" ? " ✓" : status === "partial" ? " ~" : " ○"}
          </span>
        );
      })}
    </div>
  );
}

function SortableCard({
  item,
  selected,
  onSelect,
}: {
  item: TimelineItemData;
  selected: boolean;
  onSelect: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id });

  const [isHovered, setIsHovered] = useState(false);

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
        isDragging && "z-10 opacity-80 shadow-lg"
      )}
    >
      {/* Node timeline di rail kiri */}
      <span
        className={cn(
          "absolute -left-7 top-4 size-2.5 rounded-full ring-4 ring-background transition-colors",
          selected ? "bg-primary" : "bg-muted-foreground/40 group-hover:bg-primary/60"
        )}
      />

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
          className="min-w-0 flex-1 cursor-pointer text-left"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground">
              {item.year || "—"}
            </span>
            <span className="text-[10px] text-muted-foreground/60">
              #{item.sortOrder + 1}
            </span>
          </div>
          <p className="mt-1.5 truncate text-sm font-semibold">
            {item.title || "Untitled"}
          </p>
          {item.subtitle && (
            <p className="truncate text-xs text-muted-foreground">
              {item.subtitle}
            </p>
          )}
          <div className="mt-2">
            <LocaleBadges item={item} />
          </div>
        </button>
      </div>
    </div>
  );
}

export function TimelineList({
  type,
  items,
  selectedId,
  onSelect,
  onReorder,
}: {
  type: TimelineType;
  items: TimelineItemData[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onReorder: (type: TimelineType, orderedIds: string[]) => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const itemIds = useMemo(() => items.map((i) => i.id), [items]);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = itemIds.indexOf(String(active.id));
    const newIndex = itemIds.indexOf(String(over.id));
    if (oldIndex === -1 || newIndex === -1) return;

    const next = [...itemIds];
    next.splice(newIndex, 0, next.splice(oldIndex, 1)[0]);
    onReorder(type, next);
  }

  return (
    <div className="relative ml-5 border-l-2 border-border/70 pl-6">
      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          Belum ada item. Tekan &quot;Add Item&quot; untuk menambahkan.
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={itemIds}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-3">
              {items.map((item) => (
                <SortableCard
                  key={item.id}
                  item={item}
                  selected={item.id === selectedId}
                  onSelect={() => onSelect(item.id)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}
