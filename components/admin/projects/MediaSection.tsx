"use client";

import * as React from "react";
import { useDropzone } from "react-dropzone";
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
  rectSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ImagePlus,
  Loader2,
  Trash2,
  UploadCloud,
  GripVertical,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "cn";
import { useImageUploads } from "./useImageUpload";
import type {
  ProjectImageInput,
  ProjectImageKind,
} from "@/app/admin/(dashboard)/projects/types";

interface MediaSectionProps {
  images: ProjectImageInput[];
  onChange: (updater: (prev: ProjectImageInput[]) => ProjectImageInput[]) => void;
}

let keyCounter = 0;
function nextKey() {
  return `img-${Date.now()}-${keyCounter++}`;
}

function SortableImageCard({
  image,
  onUpdate,
  onRemove,
}: {
  image: ProjectImageInput;
  onUpdate: (patch: Partial<ProjectImageInput>) => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: image.clientKey });

  const src = image.previewUrl ?? image.url;
  const uploading = image.status === "uploading";
  const failed = image.status === "error";

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "group relative overflow-hidden rounded-lg border bg-muted/30",
        isDragging && "z-10 opacity-80 shadow-lg",
        failed && "border-destructive/60"
      )}
    >
      <div className="relative aspect-[4/3] bg-muted">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={image.alt}
            className={cn("size-full object-cover", uploading && "opacity-60")}
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <ImagePlus className="size-8" />
          </div>
        )}

        {uploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/50">
            <Loader2 className="size-6 animate-spin text-foreground" />
          </div>
        )}

        {failed && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-destructive/10 text-destructive">
            <AlertCircle className="size-6" />
            <span className="text-xs font-medium">Upload gagal</span>
          </div>
        )}

        <button
          type="button"
          {...attributes}
          {...listeners}
          className="absolute left-1.5 top-1.5 cursor-grab rounded-md bg-background/80 p-1 opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 active:cursor-grabbing"
          aria-label="Drag to reorder"
        >
          <GripVertical className="size-4" />
        </button>

        <button
          type="button"
          onClick={onRemove}
          className="absolute right-1.5 top-1.5 rounded-md bg-background/80 p-1 text-muted-foreground opacity-0 backdrop-blur transition-opacity hover:text-destructive group-hover:opacity-100"
          aria-label="Delete image"
        >
          <Trash2 className="size-4" />
        </button>

        {image.kind === "mockup" && image.sortOrder === 0 && !uploading && (
          <span className="absolute bottom-1.5 left-1.5 rounded bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-primary-foreground">
            PRIMARY
          </span>
        )}
      </div>

      <div className="space-y-1 p-2">
        <Input
          value={image.alt}
          onChange={(e) => onUpdate({ alt: e.target.value })}
          placeholder="Alt text (opsional)"
          className="h-7 text-xs"
        />
      </div>
    </div>
  );
}

export function MediaSection({ images, onChange }: MediaSectionProps) {
  const [activeKind, setActiveKind] = React.useState<ProjectImageKind>("mockup");
  const { upload } = useImageUploads();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const kindImages = React.useMemo(
    () =>
      images
        .filter((i) => i.kind === activeKind)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [images, activeKind]
  );

  const counts = React.useMemo(
    () => ({
      mockup: images.filter((i) => i.kind === "mockup").length,
      gallery: images.filter((i) => i.kind === "gallery").length,
    }),
    [images]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "image/*": [".png", ".jpg", ".jpeg", ".webp", ".gif"] },
    maxSize: 8 * 1024 * 1024,
    onDrop: (files) => {
      for (const file of files) {
        const key = nextKey();
        const previewUrl = URL.createObjectURL(file);
        const placeholder: ProjectImageInput = {
          clientKey: key,
          url: "",
          alt: "",
          kind: activeKind,
          sortOrder: Number.MAX_SAFE_INTEGER,
          status: "uploading",
          previewUrl,
        };
        onChange((prev) => [...prev, placeholder]);

        upload(file)
          .then((url) => {
            onChange((prev) =>
              prev.map((img) =>
                img.clientKey === key
                  ? { ...img, url, status: "done" as const, previewUrl: undefined }
                  : img
              )
            );
            URL.revokeObjectURL(previewUrl);
          })
          .catch(() => {
            onChange((prev) =>
              prev.map((img) =>
                img.clientKey === key ? { ...img, status: "error" as const } : img
              )
            );
          });
      }
    },
  });

  function updateImage(clientKey: string, patch: Partial<ProjectImageInput>) {
    onChange((prev) =>
      prev.map((i) => (i.clientKey === clientKey ? { ...i, ...patch } : i))
    );
  }

  function removeImage(clientKey: string) {
    onChange((prev) => prev.filter((i) => i.clientKey !== clientKey));
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const current = images
      .filter((i) => i.kind === activeKind)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const oldIndex = current.findIndex((i) => i.clientKey === active.id);
    const newIndex = current.findIndex((i) => i.clientKey === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(current, oldIndex, newIndex);
    const orderMap = new Map(reordered.map((img, idx) => [img.clientKey, idx]));

    onChange((prev) =>
      prev.map((img) =>
        img.kind === activeKind
          ? { ...img, sortOrder: orderMap.get(img.clientKey) ?? img.sortOrder }
          : img
      )
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Media</CardTitle>
        <div className="flex gap-1 rounded-lg bg-muted p-1">
          {(["mockup", "gallery"] as const).map((kind) => (
            <button
              key={kind}
              type="button"
              onClick={() => setActiveKind(kind)}
              className={cn(
                "rounded-md px-3 py-1 text-sm font-medium capitalize transition-colors",
                activeKind === kind
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {kind === "mockup" ? "Mockups" : "Gallery"} ({counts[kind]})
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          {...getRootProps()}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-8 text-center transition-colors",
            isDragActive
              ? "border-primary bg-primary/5"
              : "border-border hover:border-foreground/30"
          )}
        >
          <input {...getInputProps()} />
          <UploadCloud className="size-8 text-muted-foreground" />
          <div className="text-sm">
            <span className="font-medium">
              {isDragActive ? "Drop images here" : "Drag & drop images"}
            </span>{" "}
            <span className="text-muted-foreground">or click to browse</span>
          </div>
          <p className="text-xs text-muted-foreground">
            PNG, JPG, WebP · max 8MB · untuk {activeKind === "mockup" ? "mockup slides" : "gallery"}
          </p>
        </div>

        {kindImages.length > 0 ? (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={kindImages.map((i) => i.clientKey)}
              strategy={rectSortingStrategy}
            >
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {kindImages.map((img) => (
                  <SortableImageCard
                    key={img.clientKey}
                    image={img}
                    onUpdate={(patch) => updateImage(img.clientKey, patch)}
                    onRemove={() => removeImage(img.clientKey)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        ) : (
          <div className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">
            Belum ada {activeKind === "mockup" ? "mockup" : "gallery image"}.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
