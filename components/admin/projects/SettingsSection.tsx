"use client";

import * as React from "react";
import { useDropzone } from "react-dropzone";
import { Loader2, Star, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { uploadProjectImage } from "./useImageUpload";
import type { ProjectFormPayload } from "@/app/admin/(dashboard)/projects/types";

interface SettingsSectionProps {
  form: ProjectFormPayload;
  onChange: (patch: Partial<ProjectFormPayload>) => void;
}

export function SettingsSection({ form, onChange }: SettingsSectionProps) {
  const [uploading, setUploading] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "image/*": [".png", ".jpg", ".jpeg", ".webp"] },
    maxSize: 8 * 1024 * 1024,
    maxFiles: 1,
    disabled: uploading,
    onDrop: async (files) => {
      const file = files[0];
      if (!file) return;
      setUploading(true);
      setUploadError(null);
      try {
        const url = await uploadProjectImage(file);
        onChange({ thumbnail: url });
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : "Upload gagal");
      } finally {
        setUploading(false);
      }
    },
  });

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Publishing</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field>
            <FieldLabel>Status</FieldLabel>
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
              {(
                [
                  { value: false, label: "Draft" },
                  { value: true, label: "Published" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => onChange({ isPublished: opt.value })}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    form.isPublished === opt.value
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </Field>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-3 py-2.5">
            <span className="flex items-center gap-2 text-sm">
              <Star
                className={`size-4 ${form.featured ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}`}
              />
              Featured project
            </span>
            <Switch
              checked={form.featured}
              onCheckedChange={(v) => onChange({ featured: v })}
            />
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Thumbnail</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {form.thumbnail ? (
            <div className="relative overflow-hidden rounded-lg border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={form.thumbnail}
                alt="Project thumbnail"
                className="aspect-video w-full object-cover"
              />
              <button
                type="button"
                onClick={() => onChange({ thumbnail: "" })}
                className="absolute right-2 top-2 rounded-md bg-background/80 px-2 py-1 text-xs font-medium text-destructive backdrop-blur hover:bg-background"
              >
                Remove
              </button>
            </div>
          ) : (
            <div
              {...getRootProps()}
              className={`flex aspect-video cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed text-center transition-colors ${
                isDragActive
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-foreground/30"
              }`}
            >
              <input {...getInputProps()} />
              {uploading ? (
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
              ) : (
                <UploadCloud className="size-6 text-muted-foreground" />
              )}
              <span className="text-xs text-muted-foreground">
                {uploading
                  ? "Mengunggah..."
                  : isDragActive
                    ? "Drop image here"
                    : "Drag & drop atau click — rasio 16:9"}
              </span>
            </div>
          )}
          {uploadError && (
            <p className="text-xs text-destructive">{uploadError}</p>
          )}
          <div className="flex items-center gap-2">
            <Input
              value={form.thumbnail}
              onChange={(e) => onChange({ thumbnail: e.target.value })}
              placeholder="/uploads/projects/... atau URL"
              className="h-8 font-mono text-xs"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Hero image untuk kartu project di halaman publik.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field>
            <FieldLabel htmlFor="project-role">Role</FieldLabel>
            <Input
              id="project-role"
              value={form.role}
              onChange={(e) => onChange({ role: e.target.value })}
              placeholder="Full-Stack Developer"
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="project-start-date">Start Date</FieldLabel>
            <Input
              id="project-start-date"
              value={form.startDate}
              onChange={(e) => onChange({ startDate: e.target.value })}
              placeholder="2024 – 2025"
            />
            <p className="text-xs text-muted-foreground">
              Format bebas, mis. &quot;Jan 2024&quot; atau &quot;2024 – Sekarang&quot;.
            </p>
          </Field>

          <Field>
            <FieldLabel htmlFor="project-sort-order">Sort Order</FieldLabel>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() =>
                  onChange({ sortOrder: Math.max(0, form.sortOrder - 1) })
                }
                aria-label="Decrease sort order"
              >
                −
              </Button>
              <Input
                id="project-sort-order"
                type="number"
                value={form.sortOrder}
                onChange={(e) =>
                  onChange({ sortOrder: parseInt(e.target.value, 10) || 0 })
                }
                className="w-20 text-center"
              />
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() => onChange({ sortOrder: form.sortOrder + 1 })}
                aria-label="Increase sort order"
              >
                +
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Urutan tampil di halaman /projects — nilai lebih kecil tampil dulu.
            </p>
          </Field>
        </CardContent>
      </Card>
    </div>
  );
}
