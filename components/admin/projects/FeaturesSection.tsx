"use client";

import * as React from "react";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "cn";
import { locales, type Locale } from "@/lib/i18n";
import type {
  ProjectFeatureInput,
  ProjectFeatureKind,
} from "@/app/admin/(dashboard)/projects/types";

interface FeaturesSectionProps {
  features: ProjectFeatureInput[];
  onChange: (updater: (prev: ProjectFeatureInput[]) => ProjectFeatureInput[]) => void;
}

let keyCounter = 0;
function nextKey() {
  return `feat-${Date.now()}-${keyCounter++}`;
}

function SortableFeatureItem({
  feature,
  index,
  locale,
  onUpdate,
  onRemove,
}: {
  feature: ProjectFeatureInput;
  index: number;
  locale: Locale;
  onUpdate: (patch: Partial<ProjectFeatureInput>) => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: feature.clientKey });
  const isBaseLocale = locale === "id";
  const textValue = isBaseLocale
    ? feature.text
    : (feature.translations?.[locale] ?? "");

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "flex items-start gap-2 rounded-lg border bg-card p-2",
        isDragging && "z-10 opacity-80 shadow-lg"
      )}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="mt-1.5 cursor-grab rounded p-0.5 text-muted-foreground hover:text-foreground active:cursor-grabbing"
        aria-label="Drag to reorder"
      >
        <GripVertical className="size-4" />
      </button>
      <span className="mt-1.5 w-6 shrink-0 text-right font-mono text-xs text-muted-foreground">
        {String(index + 1).padStart(2, "0")}
      </span>
      <Textarea
        value={textValue}
        onChange={(e) =>
          isBaseLocale
            ? onUpdate({ text: e.target.value })
            : onUpdate({
                translations: {
                  ...(feature.translations ?? {}),
                  [locale]: e.target.value,
                },
              })
        }
        placeholder={
          isBaseLocale
            ? "e.g. Built authentication system with JWT refresh rotation"
            : `Terjemahan ${locale.toUpperCase()} (opsional)`
        }
        rows={1}
        className="min-h-9 flex-1 resize-none border-0 bg-transparent px-1 shadow-none focus-visible:ring-0"
      />
      <button
        type="button"
        onClick={onRemove}
        className="mt-1 rounded p-1 text-muted-foreground hover:text-destructive"
        aria-label="Delete item"
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  );
}

export function FeaturesSection({ features, onChange }: FeaturesSectionProps) {
  const [activeKind, setActiveKind] = React.useState<ProjectFeatureKind>("feature");
  const [activeLocale, setActiveLocale] = React.useState<Locale>("id");
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const kindFeatures = React.useMemo(
    () =>
      features
        .filter((f) => f.kind === activeKind)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [features, activeKind]
  );

  const counts = React.useMemo(
    () => ({
      feature: features.filter((f) => f.kind === "feature").length,
      contribution: features.filter((f) => f.kind === "contribution").length,
    }),
    [features]
  );

  function addFeature() {
    onChange((prev) => [
      ...prev,
      {
        clientKey: nextKey(),
        text: "",
        kind: activeKind,
        sortOrder: Number.MAX_SAFE_INTEGER,
        translations: {},
      },
    ]);
  }

  function updateFeature(clientKey: string, patch: Partial<ProjectFeatureInput>) {
    onChange((prev) =>
      prev.map((f) => (f.clientKey === clientKey ? { ...f, ...patch } : f))
    );
  }

  function removeFeature(clientKey: string) {
    onChange((prev) => prev.filter((f) => f.clientKey !== clientKey));
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const current = features
      .filter((f) => f.kind === activeKind)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const oldIndex = current.findIndex((f) => f.clientKey === active.id);
    const newIndex = current.findIndex((f) => f.clientKey === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(current, oldIndex, newIndex);
    const orderMap = new Map(reordered.map((f, idx) => [f.clientKey, idx]));

    onChange((prev) =>
      prev.map((f) =>
        f.kind === activeKind
          ? { ...f, sortOrder: orderMap.get(f.clientKey) ?? f.sortOrder }
          : f
      )
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Key Points</CardTitle>
        <div className="flex gap-1 rounded-lg bg-muted p-1">
          <button
            type="button"
            onClick={() => setActiveKind("feature")}
            className={cn(
              "rounded-md px-3 py-1 text-sm font-medium transition-colors",
              activeKind === "feature"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Key Features ({counts.feature})
          </button>
          <button
            type="button"
            onClick={() => setActiveKind("contribution")}
            className={cn(
              "rounded-md px-3 py-1 text-sm font-medium transition-colors",
              activeKind === "contribution"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            My Contributions ({counts.contribution})
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Bahasa:</span>
          <div className="flex gap-1 rounded-lg bg-muted p-1">
            {locales.map((locale) => (
              <button
                key={locale}
                type="button"
                onClick={() => setActiveLocale(locale)}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  activeLocale === locale
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {locale.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {activeLocale !== "id" && (
          <p className="text-xs text-muted-foreground">
            Mengedit terjemahan {activeLocale.toUpperCase()} — kosongkan untuk
            fallback ke teks utama.
          </p>
        )}
        {kindFeatures.length > 0 ? (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={kindFeatures.map((f) => f.clientKey)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2">
                {kindFeatures.map((f, idx) => (
                  <SortableFeatureItem
                    key={f.clientKey}
                    feature={f}
                    index={idx}
                    locale={activeLocale}
                    onUpdate={(patch) => updateFeature(f.clientKey, patch)}
                    onRemove={() => removeFeature(f.clientKey)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        ) : (
          <div className="rounded-lg border border-dashed py-8 text-center text-sm text-muted-foreground">
            Belum ada item.
          </div>
        )}

        <Button type="button" variant="outline" size="sm" onClick={addFeature}>
          <Plus className="size-4" />
          Add {activeKind === "feature" ? "Feature" : "Contribution"}
        </Button>
      </CardContent>
    </Card>
  );
}
