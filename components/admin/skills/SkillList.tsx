"use client";

import { useMemo } from "react";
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
import { GripVertical, Pencil, Star } from "lucide-react";
import { cn } from "cn";
import { icons as lucideIcons } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { SkillData } from "@/lib/skills";
import {
  BadgePreview,
  LevelBar,
  RelationPill,
  SkillIcon,
  UncategorizedPill,
} from "./SkillBits";

function CategoryMiniIcon({ iconKey }: { iconKey: string | null }) {
  const Icon = iconKey
    ? lucideIcons[iconKey as keyof typeof lucideIcons]
    : null;
  return Icon ? <Icon className="size-3" /> : null;
}

export function SkillRowContent({
  skill,
  onEdit,
  onToggleFeatured,
  onToggleActive,
}: {
  skill: SkillData;
  onEdit: () => void;
  onToggleFeatured: (value: boolean) => void;
  onToggleActive: (value: boolean) => void;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <button
        type="button"
        onClick={onEdit}
        className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted"
        aria-label={`Edit ${skill.name}`}
      >
        <SkillIcon iconKey={skill.iconKey} size={22} />
      </button>

      <button
        type="button"
        onClick={onEdit}
        className="min-w-0 flex-1 cursor-pointer text-left"
      >
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="truncate text-sm font-semibold">
            {skill.name}
          </span>
          <BadgePreview badge={skill.badge} color={skill.color} />
          {skill.isFeatured && (
            <span title="Featured di Home">
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
            </span>
          )}
          {!skill.isActive && (
            <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              inactive
            </span>
          )}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          {skill.group ? (
            <RelationPill
              label={skill.group.title}
              inactive={!skill.group.isActive}
            />
          ) : (
            <UncategorizedPill label="No group" />
          )}
          {skill.category ? (
            <RelationPill
              label={skill.category.label}
              inactive={!skill.category.isActive}
              icon={<CategoryMiniIcon iconKey={skill.category.iconKey} />}
            />
          ) : (
            <UncategorizedPill label="No category" />
          )}
        </div>
      </button>

      <div className="hidden shrink-0 sm:block">
        <LevelBar level={skill.level} />
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => onToggleFeatured(!skill.isFeatured)}
          title={skill.isFeatured ? "Featured — klik untuk hapus" : "Jadikan featured"}
          className={cn(
            "rounded-md p-1.5 transition-colors",
            skill.isFeatured
              ? "text-amber-500 hover:bg-amber-500/10"
              : "text-muted-foreground/50 hover:bg-muted hover:text-amber-500"
          )}
        >
          <Star
            className={cn("size-4", skill.isFeatured && "fill-current")}
          />
        </button>
        <Switch
          checked={skill.isActive}
          onCheckedChange={onToggleActive}
          aria-label={`Toggle aktif ${skill.name}`}
        />
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onEdit}
          aria-label={`Edit ${skill.name}`}
        >
          <Pencil className="size-4" />
        </Button>
      </div>
    </div>
  );
}

function SortableSkillRow({
  skill,
  onEdit,
  onToggleFeatured,
  onToggleActive,
}: {
  skill: SkillData;
  onEdit: () => void;
  onToggleFeatured: (value: boolean) => void;
  onToggleActive: (value: boolean) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: skill.id });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "flex items-center gap-3 border-b px-3 py-2.5 last:border-b-0",
        isDragging && "relative z-10 bg-muted/60 shadow-md"
      )}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label="Seret untuk mengubah urutan"
        className="cursor-grab rounded p-1 text-muted-foreground opacity-40 hover:bg-muted hover:text-foreground hover:opacity-100 active:cursor-grabbing"
      >
        <GripVertical className="size-4" />
      </button>
      <div className="min-w-0 flex-1">
        <SkillRowContent
          skill={skill}
          onEdit={onEdit}
          onToggleFeatured={onToggleFeatured}
          onToggleActive={onToggleActive}
        />
      </div>
    </div>
  );
}

// Satu scope drag-and-drop: flat view (semua item) atau satu section group.
export function SkillDndList({
  items,
  onReorder,
  onEdit,
  onToggleFeatured,
  onToggleActive,
}: {
  items: SkillData[];
  onReorder: (orderedIds: string[]) => void;
  onEdit: (skill: SkillData) => void;
  onToggleFeatured: (skill: SkillData, value: boolean) => void;
  onToggleActive: (skill: SkillData, value: boolean) => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );
  const ids = useMemo(() => items.map((i) => i.id), [items]);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = ids.indexOf(String(active.id));
    const newIndex = ids.indexOf(String(over.id));
    if (oldIndex === -1 || newIndex === -1) return;
    const next = [...ids];
    next.splice(newIndex, 0, next.splice(oldIndex, 1)[0]);
    onReorder(next);
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <div className="divide-y rounded-xl border bg-card">
          {items.map((skill) => (
            <SortableSkillRow
              key={skill.id}
              skill={skill}
              onEdit={() => onEdit(skill)}
              onToggleFeatured={(v) => onToggleFeatured(skill, v)}
              onToggleActive={(v) => onToggleActive(skill, v)}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}

// Versi non-draggable untuk grid view
export function SkillGridCard({
  skill,
  onEdit,
  onToggleFeatured,
  onToggleActive,
}: {
  skill: SkillData;
  onEdit: () => void;
  onToggleFeatured: (value: boolean) => void;
  onToggleActive: (value: boolean) => void;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={onEdit}
          className="flex size-11 items-center justify-center rounded-lg bg-muted"
          aria-label={`Edit ${skill.name}`}
        >
          <SkillIcon iconKey={skill.iconKey} size={24} />
        </button>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onToggleFeatured(!skill.isFeatured)}
            title="Featured"
            className={cn(
              "rounded-md p-1.5",
              skill.isFeatured
                ? "text-amber-500"
                : "text-muted-foreground/40 hover:text-amber-500"
            )}
          >
            <Star className={cn("size-4", skill.isFeatured && "fill-current")} />
          </button>
          <Switch
            checked={skill.isActive}
            onCheckedChange={onToggleActive}
            aria-label={`Toggle aktif ${skill.name}`}
          />
        </div>
      </div>

      <button type="button" onClick={onEdit} className="cursor-pointer text-left">
        <p className="truncate text-sm font-semibold">{skill.name}</p>
        <div className="mt-1 flex flex-wrap gap-1">
          {skill.group ? (
            <RelationPill label={skill.group.title} inactive={!skill.group.isActive} />
          ) : (
            <UncategorizedPill label="No group" />
          )}
          {skill.category ? (
            <RelationPill
              label={skill.category.label}
              inactive={!skill.category.isActive}
              icon={<CategoryMiniIcon iconKey={skill.category.iconKey} />}
            />
          ) : (
            <UncategorizedPill label="No category" />
          )}
        </div>
      </button>

      <LevelBar level={skill.level} />
      <div className="flex items-center justify-between">
        <BadgePreview badge={skill.badge} color={skill.color} />
        <Button variant="ghost" size="icon-sm" onClick={onEdit}>
          <Pencil className="size-4" />
        </Button>
      </div>
    </div>
  );
}
