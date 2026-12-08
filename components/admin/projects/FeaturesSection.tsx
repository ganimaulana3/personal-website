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
import {
  GripVertical,
  ImagePlus,
  Images,
  Languages,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "cn";
import { locales, type Locale } from "@/lib/i18n";
import { uploadProjectImage } from "./useImageUpload";
import type {
  ProjectFeatureCategory,
  ProjectFeatureImageInput,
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

let imageKeyCounter = 0;
function nextImageKey() {
  return `featimg-${Date.now()}-${imageKeyCounter++}`;
}

function FeatureImages({
  feature,
  onUpdate,
}: {
  feature: ProjectFeatureInput;
  onUpdate: (patch: Partial<ProjectFeatureInput>) => void;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);
  const images = feature.images ?? [];

  function updateImages(next: ProjectFeatureImageInput[]) {
    onUpdate({ images: next });
  }

  async function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    setUploading(true);
    // Snapshot lokal supaya update berturut-turut tidak saling menimpa
    const current = [...images];
    try {
      for (const file of files) {
        const key = nextImageKey();
        const previewUrl = URL.createObjectURL(file);
        const placeholder: ProjectFeatureImageInput = {
          clientKey: key,
          url: "",
          alt: "",
          showInGallery: true,
          sortOrder: Number.MAX_SAFE_INTEGER,
          status: "uploading",
          previewUrl,
        };
        current.push(placeholder);
        updateImages([...current]);

        try {
          const url = await uploadProjectImage(file);
          const idx = current.findIndex((i) => i.clientKey === key);
          if (idx >= 0) {
            current[idx] = {
              ...current[idx],
              url,
              status: "done",
              previewUrl: undefined,
            };
            updateImages([...current]);
          }
          URL.revokeObjectURL(previewUrl);
        } catch {
          const idx = current.findIndex((i) => i.clientKey === key);
          if (idx >= 0) {
            current[idx] = { ...current[idx], status: "error" };
            updateImages([...current]);
          }
          URL.revokeObjectURL(previewUrl);
        }
      }
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="ml-9 mt-2 space-y-2 border-l-2 border-border/60 pl-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        multiple
        className="hidden"
        onChange={handleFiles}
      />

      {images.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {images.map((img) => {
            const src = img.previewUrl ?? img.url;
            const isUploading = img.status === "uploading";
            const isError = img.status === "error";
            return (
              <div
                key={img.clientKey}
                className={cn(
                  "group relative h-16 w-24 overflow-hidden rounded-md border bg-muted/40",
                  isError && "border-destructive/60"
                )}
              >
                {src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={src}
                    alt={img.alt}
                    className={cn(
                      "size-full object-cover",
                      isUploading && "opacity-50"
                    )}
                  />
                ) : (
                  <div className="flex size-full items-center justify-center text-muted-foreground">
                    <ImagePlus className="size-5" />
                  </div>
                )}
                {isUploading && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Loader2 className="size-4 animate-spin text-foreground" />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() =>
                    updateImages(images.filter((i) => i.clientKey !== img.clientKey))
                  }
                  className="absolute right-1 top-1 rounded bg-background/80 p-0.5 text-muted-foreground opacity-0 backdrop-blur transition-opacity hover:text-destructive group-hover:opacity-100"
                  aria-label="Hapus gambar"
                >
                  <Trash2 className="size-3" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateImages(
                      images.map((i) =>
                        i.clientKey === img.clientKey
                          ? { ...i, showInGallery: !i.showInGallery }
                          : i
                      )
                    )
                  }
                  title={
                    img.showInGallery
                      ? "Tampil di Project Gallery — klik untuk sembunyikan"
                      : "Tidak tampil di Project Gallery — klik untuk tampilkan"
                  }
                  className={cn(
                    "absolute bottom-1 left-1 flex items-center gap-1 rounded px-1 py-0.5 text-[9px] font-semibold backdrop-blur transition-colors",
                    img.showInGallery
                      ? "bg-primary text-primary-foreground"
                      : "bg-background/80 text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Images className="size-2.5" />
                  Gallery
                </button>
              </div>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="inline-flex items-center gap-1.5 rounded-md border border-dashed px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground disabled:opacity-50"
      >
        {uploading ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <ImagePlus className="size-3.5" />
        )}
        {uploading ? "Mengupload..." : "Tambah gambar"}
      </button>
    </div>
  );
}

function SortableFeatureItem({
  feature,
  index,
  locale,
  showImages,
  onUpdate,
  onRemove,
}: {
  feature: ProjectFeatureInput;
  index: number;
  locale: Locale;
  showImages: boolean;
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
        "rounded-lg border bg-card p-2",
        isDragging && "z-10 opacity-80 shadow-lg"
      )}
    >
      <div className="flex items-start gap-2">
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
      {showImages && (
        <FeatureImages feature={feature} onUpdate={onUpdate} />
      )}
    </div>
  );
}

const FEATURE_CATEGORIES: { value: ProjectFeatureCategory; label: string }[] = [
  { value: "frontend", label: "Frontend" },
  { value: "admin", label: "Admin" },
];

export function FeaturesSection({ features, onChange }: FeaturesSectionProps) {
  const [activeKind, setActiveKind] = React.useState<ProjectFeatureKind>("feature");
  const [activeCategory, setActiveCategory] = React.useState<ProjectFeatureCategory>("frontend");
  const [activeLocale, setActiveLocale] = React.useState<Locale>("id");
  const [translating, setTranslating] = React.useState(false);
  const [translateError, setTranslateError] = React.useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const kindFeatures = React.useMemo(
    () =>
      features
        .filter(
          (f) =>
            f.kind === activeKind &&
            (activeKind !== "feature" || f.category === activeCategory)
        )
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [features, activeKind, activeCategory]
  );

  const counts = React.useMemo(
    () => ({
      feature: features.filter((f) => f.kind === "feature").length,
      contribution: features.filter((f) => f.kind === "contribution").length,
      frontend: features.filter(
        (f) => f.kind === "feature" && f.category === "frontend"
      ).length,
      admin: features.filter(
        (f) => f.kind === "feature" && f.category === "admin"
      ).length,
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
        category: activeKind === "feature" ? activeCategory : "frontend",
        sortOrder: Number.MAX_SAFE_INTEGER,
        translations: {},
        images: [],
      },
    ]);
  }

  function updateFeature(clientKey: string, patch: Partial<ProjectFeatureInput>) {
    onChange((prev) =>
      prev.map((f) => (f.clientKey === clientKey ? { ...f, ...patch } : f))
    );
  }

  async function handleAutoTranslate() {
    const targets = (["en", "jp"] as const).filter(
      (locale) =>
        kindFeatures.some(
          (f) => f.text.trim() && !(f.translations?.[locale] ?? "").trim()
        )
    );
    if (targets.length === 0 || translating) return;

    setTranslating(true);
    setTranslateError(null);
    try {
      const results = await Promise.all(
        targets.map(async (locale) => {
          const entries = kindFeatures
            .filter(
              (f) => f.text.trim() && !(f.translations?.[locale] ?? "").trim()
            )
            .map((f) => ({ clientKey: f.clientKey, text: f.text.trim() }));

          const res = await fetch("/api/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              target: locale,
              texts: entries.map((e) => e.text),
            }),
          });
          if (!res.ok) {
            const data = (await res.json().catch(() => null)) as {
              error?: string;
            } | null;
            throw new Error(data?.error ?? `Translate ${locale.toUpperCase()} gagal`);
          }
          const data = (await res.json()) as { translations?: unknown };
          if (
            !Array.isArray(data.translations) ||
            data.translations.length !== entries.length
          ) {
            throw new Error(`Response ${locale.toUpperCase()} tidak valid`);
          }
          return {
            locale,
            entries,
            translations: data.translations as string[],
          };
        })
      );

      onChange((prev) =>
        prev.map((f) => {
          const patch: Partial<Record<Locale, string>> = {};
          for (const result of results) {
            const idx = result.entries.findIndex(
              (e) => e.clientKey === f.clientKey
            );
            if (idx >= 0) patch[result.locale] = result.translations[idx];
          }
          if (Object.keys(patch).length === 0) return f;
          return {
            ...f,
            translations: { ...(f.translations ?? {}), ...patch },
          };
        })
      );
    } catch (error) {
      setTranslateError(
        error instanceof Error ? error.message : "Terjemahan gagal"
      );
    } finally {
      setTranslating(false);
    }
  }

  function removeFeature(clientKey: string) {
    onChange((prev) => prev.filter((f) => f.clientKey !== clientKey));
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const current = features
      .filter(
        (f) =>
          f.kind === activeKind &&
          (activeKind !== "feature" || f.category === activeCategory)
      )
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const oldIndex = current.findIndex((f) => f.clientKey === active.id);
    const newIndex = current.findIndex((f) => f.clientKey === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(current, oldIndex, newIndex);
    const orderMap = new Map(reordered.map((f, idx) => [f.clientKey, idx]));

    onChange((prev) =>
      prev.map((f) => {
        if (
          f.kind !== activeKind ||
          (activeKind === "feature" && f.category !== activeCategory)
        ) {
          return f;
        }
        return { ...f, sortOrder: orderMap.get(f.clientKey) ?? f.sortOrder };
      })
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
        {activeKind === "feature" && (
          <div className="flex gap-1 rounded-lg bg-muted p-1">
            {FEATURE_CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                type="button"
                onClick={() => setActiveCategory(cat.value)}
                className={cn(
                  "rounded-md px-3 py-1 text-sm font-medium transition-colors",
                  activeCategory === cat.value
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {cat.label} ({counts[cat.value]})
              </button>
            ))}
          </div>
        )}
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
                    showImages={activeKind === "feature"}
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

        {translateError && (
          <p className="text-xs text-destructive">{translateError}</p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={addFeature}>
            <Plus className="size-4" />
            Add {activeKind === "feature"
              ? FEATURE_CATEGORIES.find((c) => c.value === activeCategory)?.label ?? "Feature"
              : "Contribution"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAutoTranslate}
            disabled={
              translating ||
              !kindFeatures.some((f) => f.text.trim())
            }
          >
            <Languages className="size-4" />
            {translating
              ? "Translating..."
              : "Auto Translate EN/JP"}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Auto Translate mengisi terjemahan EN &amp; JP yang masih kosong dari
          teks utama (ID).
        </p>
      </CardContent>
    </Card>
  );
}
