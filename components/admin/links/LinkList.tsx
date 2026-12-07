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
import { ExternalLink, Globe, GripVertical } from "lucide-react";
import { cn } from "cn";
import { locales } from "@/lib/i18n";
import {
  linkLocaleStatus,
  LOCALE_META,
  resolveLinkText,
  type LinkItemData,
  type LinkLocaleStatus,
} from "@/lib/links";
import { linkIcons } from "@/components/links/linkIcons";
import { DEFAULT_LINK_LOCALE } from "@/lib/links";

const STATUS_DOT: Record<LinkLocaleStatus, string> = {
  complete: "bg-emerald-500",
  partial: "bg-amber-500",
  missing: "bg-muted-foreground/30",
};

function getHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function LocaleBadges({ item }: { item: LinkItemData }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {locales.map((locale) => {
        const status = linkLocaleStatus(item, locale);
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
  onToggleActive,
}: {
  item: LinkItemData;
  selected: boolean;
  onSelect: () => void;
  onToggleActive: (value: boolean) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id });

  const [isHovered, setIsHovered] = useState(false);
  const { title } = resolveLinkText(item, DEFAULT_LINK_LOCALE);
  const Icon = linkIcons[(item.iconKey ?? "").toLowerCase()] ?? Globe;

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
        !item.isActive && "opacity-60",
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
            <Icon className="size-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-semibold">
                {title || "Untitled"}
              </span>
              <span className="shrink-0 text-[10px] text-muted-foreground/60">
                #{item.sortOrder + 1}
              </span>
            </span>
            <span className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
              <ExternalLink className="size-3 shrink-0" />
              {getHostname(item.url)}
            </span>
            <div className="mt-2">
              <LocaleBadges item={item} />
            </div>
          </span>
        </button>

        <button
          type="button"
          role="switch"
          aria-checked={item.isActive}
          aria-label={item.isActive ? "Nonaktifkan link" : "Aktifkan link"}
          onClick={() => onToggleActive(!item.isActive)}
          className={cn(
            "mt-1 inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors",
            item.isActive ? "bg-primary" : "bg-muted-foreground/30"
          )}
        >
          <span
            className={cn(
              "size-4 rounded-full bg-white shadow transition-transform",
              item.isActive ? "translate-x-4" : "translate-x-0"
            )}
          />
        </button>
      </div>
    </div>
  );
}

export function LinkList({
  items,
  selectedId,
  onSelect,
  onReorder,
  onToggleActive,
}: {
  items: LinkItemData[];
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

  const itemIds = useMemo(() => items.map((i) => i.id), [items]);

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

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
        Belum ada link. Tekan &quot;Add Link&quot; untuk menambahkan.
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
        <div className="space-y-3">
          {items.map((item) => (
            <SortableCard
              key={item.id}
              item={item}
              selected={item.id === selectedId}
              onSelect={() => onSelect(item.id)}
              onToggleActive={(v) => onToggleActive(item.id, v)}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
