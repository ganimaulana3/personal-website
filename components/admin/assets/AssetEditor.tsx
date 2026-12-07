"use client";

import { useMemo, useRef, useState } from "react";
import { cn } from "cn";
import { Copy, ExternalLink, ImagePlus, Save, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { locales, type Locale } from "@/lib/i18n";
import {
  ASSET_TYPES,
  DEFAULT_ASSET_LOCALE,
  type AssetData,
  type AssetType,
} from "@/lib/assets";
import { uploadAssetPreview } from "@/components/admin/projects/useImageUpload";
import {
  deleteAssetAction,
  saveAssetAction,
} from "@/app/admin/(dashboard)/assets/actions";
import type { AssetPayload } from "@/app/admin/(dashboard)/assets/types";

const LOCALE_META: Record<Locale, { code: string; label: string }> = {
  id: { code: "ID", label: "Indonesia" },
  en: { code: "EN", label: "English" },
  jp: { code: "JP", label: "日本語" },
};

const TYPE_LABELS: Record<AssetType, string> = {
  preset: "Preset",
  footage: "Footage",
  audio: "Audio",
};

const LICENSE_OPTIONS = [
  { value: "", label: "—" },
  { value: "free", label: "Gratis (Free)" },
  { value: "cc-by", label: "CC BY" },
  { value: "cc-by-nc", label: "CC BY-NC" },
  { value: "personal", label: "Personal use" },
];

interface LocaleDraft {
  title: string;
  description: string;
}

interface AssetDraft {
  slug: string;
  type: AssetType;
  category: string;
  title: string;
  description: string;
  fileUrl: string;
  fileName: string;
  fileSizeMb: string;
  previewUrl: string;
  tags: string;
  license: string;
  isFeatured: boolean;
  isActive: boolean;
  locales: Record<Locale, LocaleDraft>;
}

type SaveState = "idle" | "saving" | "saved" | "error";

function emptyLocaleDraft(): LocaleDraft {
  return { title: "", description: "" };
}

function bytesToMb(bytes: number | null): string {
  if (bytes == null) return "";
  const mb = bytes / (1024 * 1024);
  return Number.isInteger(mb) ? String(mb) : mb.toFixed(2);
}

function toDraft(asset: AssetData): AssetDraft {
  const localesDraft = {} as Record<Locale, LocaleDraft>;
  for (const locale of locales) {
    localesDraft[locale] = emptyLocaleDraft();
  }
  for (const t of asset.translations) {
    localesDraft[t.locale] = {
      title: t.title ?? "",
      description: t.description ?? "",
    };
  }
  return {
    slug: asset.slug,
    type: asset.type,
    category: asset.category ?? "",
    title: asset.title,
    description: asset.description ?? "",
    fileUrl: asset.fileUrl,
    fileName: asset.fileName ?? "",
    fileSizeMb: bytesToMb(asset.fileSize),
    previewUrl: asset.previewUrl ?? "",
    tags: asset.tags.join(", "),
    license: asset.license ?? "",
    isFeatured: asset.isFeatured,
    isActive: asset.isActive,
    locales: localesDraft,
  };
}

function draftJson(draft: AssetDraft): string {
  return JSON.stringify(draft);
}

function toPayload(id: string, draft: AssetDraft): AssetPayload {
  const translations: AssetPayload["translations"] = {};
  for (const locale of locales) {
    if (locale === DEFAULT_ASSET_LOCALE) continue;
    translations[locale] = { ...draft.locales[locale] };
  }
  return {
    id,
    slug: draft.slug,
    type: draft.type,
    category: draft.category,
    title: draft.title,
    description: draft.description,
    fileUrl: draft.fileUrl,
    fileName: draft.fileName,
    fileSizeMb: draft.fileSizeMb,
    previewUrl: draft.previewUrl,
    tags: draft.tags,
    license: draft.license,
    isFeatured: draft.isFeatured,
    isActive: draft.isActive,
    translations,
  };
}

const SAVE_LABEL: Record<SaveState, string> = {
  idle: "Belum ada perubahan",
  saving: "Menyimpan…",
  saved: "Tersimpan",
  error: "Gagal menyimpan",
};

export function AssetEditor({
  asset,
  onSaved,
  onDeleted,
}: {
  asset: AssetData;
  onSaved: (asset: AssetData) => void;
  onDeleted: (id: string) => void;
}) {
  const [draft, setDraft] = useState<AssetDraft>(() => toDraft(asset));
  const [activeLocale, setActiveLocale] = useState<Locale>(DEFAULT_ASSET_LOCALE);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [fieldErrors, setFieldErrors] = useState<
    Partial<
      Record<
        | "title"
        | "slug"
        | "type"
        | "fileUrl"
        | "fileSizeMb"
        | "previewUrl"
        | "license"
        | "description",
        string
      >
    >
  >({});
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isUploadingPreview, setIsUploadingPreview] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [savedJson, setSavedJson] = useState(() => draftJson(toDraft(asset)));

  const currentJson = useMemo(() => draftJson(draft), [draft]);
  const isDirty = currentJson !== savedJson;

  function patch(partial: Partial<AssetDraft>) {
    setSaveState("idle");
    setDraft((p) => ({ ...p, ...partial }));
  }

  function updateLocale(
    locale: Locale,
    field: keyof LocaleDraft,
    value: string
  ) {
    setSaveState("idle");
    if (locale === DEFAULT_ASSET_LOCALE) {
      setDraft((p) => ({ ...p, [field]: value }));
      return;
    }
    setDraft((p) => ({
      ...p,
      locales: {
        ...p.locales,
        [locale]: { ...p.locales[locale], [field]: value },
      },
    }));
  }

  function copyDefaultToLocale(locale: Locale) {
    setDraft((p) => ({
      ...p,
      locales: {
        ...p.locales,
        [locale]: { title: p.title, description: p.description },
      },
    }));
  }

  function localeStatus(locale: Locale): "complete" | "partial" | "missing" {
    if (locale === DEFAULT_ASSET_LOCALE) {
      return draft.title.trim() ? "complete" : "missing";
    }
    const l = draft.locales[locale];
    if (!l.title.trim() && !l.description.trim()) return "missing";
    return l.title.trim() ? "complete" : "partial";
  }

  async function handlePreviewUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setIsUploadingPreview(true);
    setUploadError(null);
    try {
      const url = await uploadAssetPreview(file);
      patch({ previewUrl: url });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload gagal");
    } finally {
      setIsUploadingPreview(false);
    }
  }

  async function handleSave() {
    setSaveState("saving");
    setFieldErrors({});
    setFormError(null);
    const res = await saveAssetAction(toPayload(asset.id, draft));

    if (!res.ok) {
      setSaveState("error");
      setFieldErrors(res.fieldErrors ?? {});
      setFormError(res.fieldErrors ? null : res.error);
      return;
    }

    const normalized = toDraft(res.asset);
    const normalizedJson = draftJson(normalized);
    setSavedJson(normalizedJson);
    setDraft(normalized);
    setSaveState("saved");
    onSaved(res.asset);
  }

  async function handleDelete() {
    setIsDeleting(true);
    setDeleteError(null);
    const res = await deleteAssetAction(asset.id);
    setIsDeleting(false);
    if (!res.ok) {
      setDeleteError(res.error);
      return;
    }
    setDeleteOpen(false);
    onDeleted(asset.id);
  }

  const translationCount = asset.translations.length;
  const activeIsDefault = activeLocale === DEFAULT_ASSET_LOCALE;
  const STATUS_DOT = {
    complete: "bg-emerald-500",
    partial: "bg-amber-500",
    missing: "bg-muted-foreground/30",
  } as const;

  return (
    <Card>
      <CardHeader className="border-b">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CardTitle className="truncate">
              {draft.title.trim() || "Untitled"}
            </CardTitle>
            <Badge variant="secondary">{TYPE_LABELS[draft.type]}</Badge>
            {draft.isFeatured && <Badge variant="outline">Featured</Badge>}
            {!draft.isActive && <Badge variant="outline">Nonaktif</Badge>}
          </div>
          <span
            className={`text-xs font-medium ${
              saveState === "error"
                ? "text-destructive"
                : saveState === "saved"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-muted-foreground"
            }`}
          >
            {isDirty && saveState !== "saving" && saveState !== "error"
              ? "Belum disimpan"
              : SAVE_LABEL[saveState]}
          </span>
        </div>
        <CardDescription>
          Aset ini tampil di halaman /assets. File dihosting eksternal —
          cukup isi URL download-nya (Google Drive, dll).
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6 pt-6">
        {/* Zona Global — berlaku untuk semua bahasa */}
        <FieldGroup>
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Informasi Umum
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field data-invalid={Boolean(fieldErrors.slug)}>
              <FieldLabel htmlFor="as-slug">Slug</FieldLabel>
              <Input
                id="as-slug"
                value={draft.slug}
                onChange={(e) => patch({ slug: e.target.value })}
                placeholder="auto-dari-judul"
              />
              <FieldError>{fieldErrors.slug}</FieldError>
            </Field>

            <Field data-invalid={Boolean(fieldErrors.type)}>
              <FieldLabel>Tipe</FieldLabel>
              <Select
                value={draft.type}
                onValueChange={(v) => patch({ type: v as AssetType })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ASSET_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {TYPE_LABELS[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError>{fieldErrors.type}</FieldError>
            </Field>

            <Field>
              <FieldLabel htmlFor="as-category">Kategori</FieldLabel>
              <Input
                id="as-category"
                value={draft.category}
                onChange={(e) => patch({ category: e.target.value })}
                placeholder="luts, transition, bgm, sfx…"
              />
              <FieldDescription>
                Opsional — tampil sebagai badge di kartu.
              </FieldDescription>
            </Field>

            <Field data-invalid={Boolean(fieldErrors.license)}>
              <FieldLabel>Lisensi</FieldLabel>
              <Select
                value={draft.license || "__none__"}
                onValueChange={(v) =>
                  patch({ license: v === "__none__" ? "" : v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LICENSE_OPTIONS.map((o) => (
                    <SelectItem
                      key={o.value || "none"}
                      value={o.value || "__none__"}
                    >
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError>{fieldErrors.license}</FieldError>
            </Field>

            <Field>
              <FieldLabel htmlFor="as-tags">Tags</FieldLabel>
              <Input
                id="as-tags"
                value={draft.tags}
                onChange={(e) => patch({ tags: e.target.value })}
                placeholder="premiere, after-effects, free…"
              />
              <FieldDescription>Pisahkan dengan koma.</FieldDescription>
            </Field>

            <Field data-invalid={Boolean(fieldErrors.fileSizeMb)}>
              <FieldLabel htmlFor="as-size">Ukuran File (MB)</FieldLabel>
              <Input
                id="as-size"
                inputMode="decimal"
                value={draft.fileSizeMb}
                onChange={(e) => patch({ fileSizeMb: e.target.value })}
                placeholder="48"
              />
              <FieldError>{fieldErrors.fileSizeMb}</FieldError>
            </Field>
          </div>

          <Field data-invalid={Boolean(fieldErrors.fileUrl)}>
            <FieldLabel htmlFor="as-fileurl">URL File Download *</FieldLabel>
            <Input
              id="as-fileurl"
              value={draft.fileUrl}
              onChange={(e) => patch({ fileUrl: e.target.value })}
              placeholder="https://drive.google.com/…"
            />
            <FieldError>{fieldErrors.fileUrl}</FieldError>
            <FieldDescription>
              Wajib URL http/https — file tidak diupload ke server.
            </FieldDescription>
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="as-filename">Nama File</FieldLabel>
              <Input
                id="as-filename"
                value={draft.fileName}
                onChange={(e) => patch({ fileName: e.target.value })}
                placeholder="preset-luts.zip"
              />
            </Field>

            <Field data-invalid={Boolean(fieldErrors.previewUrl)}>
              <FieldLabel htmlFor="as-preview">URL Preview</FieldLabel>
              <div className="flex gap-2">
                <Input
                  id="as-preview"
                  value={draft.previewUrl}
                  onChange={(e) => patch({ previewUrl: e.target.value })}
                  placeholder="https://…/thumbnail.jpg"
                  className="min-w-0 flex-1"
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={handlePreviewUpload}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  disabled={isUploadingPreview}
                  onClick={() => fileInputRef.current?.click()}
                  title="Upload gambar preview"
                >
                  <ImagePlus />
                </Button>
              </div>
              <FieldError>{fieldErrors.previewUrl}</FieldError>
              {uploadError && (
                <p className="text-xs text-destructive">{uploadError}</p>
              )}
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field>
              <div className="flex items-center justify-between gap-4 rounded-lg border bg-muted/30 px-3.5 py-2.5">
                <div className="space-y-0.5">
                  <FieldLabel htmlFor="as-active" className="cursor-pointer">
                    Aktif
                  </FieldLabel>
                  <FieldDescription className="text-xs">
                    Aset nonaktif disembunyikan dari halaman /assets.
                  </FieldDescription>
                </div>
                <Switch
                  id="as-active"
                  checked={draft.isActive}
                  onCheckedChange={(v) => patch({ isActive: v })}
                />
              </div>
            </Field>
            <Field>
              <div className="flex items-center justify-between gap-4 rounded-lg border bg-muted/30 px-3.5 py-2.5">
                <div className="space-y-0.5">
                  <FieldLabel htmlFor="as-featured" className="cursor-pointer">
                    Featured
                  </FieldLabel>
                  <FieldDescription className="text-xs">
                    Penanda visual untuk aset unggulan.
                  </FieldDescription>
                </div>
                <Switch
                  id="as-featured"
                  checked={draft.isFeatured}
                  onCheckedChange={(v) => patch({ isFeatured: v })}
                />
              </div>
            </Field>
          </div>
        </FieldGroup>

        <Separator />

        {/* Zona Lokalized — konten per bahasa */}
        <FieldGroup>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Konten per Bahasa
            </p>
            {!activeIsDefault && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => copyDefaultToLocale(activeLocale)}
              >
                <Copy />
                Copy dari Default
              </Button>
            )}
          </div>

          <Tabs
            value={activeLocale}
            onValueChange={(v) => setActiveLocale(v as Locale)}
          >
            <TabsList className="w-full justify-start sm:w-fit">
              {locales.map((locale) => {
                const status = localeStatus(locale);
                return (
                  <TabsTrigger key={locale} value={locale} className="gap-2">
                    <span className="font-semibold">{LOCALE_META[locale].code}</span>
                    <span className="hidden text-xs text-muted-foreground sm:inline">
                      {LOCALE_META[locale].label}
                    </span>
                    {locale === DEFAULT_ASSET_LOCALE && (
                      <Badge variant="outline" className="px-1 text-[10px]">
                        DEFAULT
                      </Badge>
                    )}
                    <span
                      className={cn("size-1.5 rounded-full", STATUS_DOT[status])}
                      title={status}
                    />
                  </TabsTrigger>
                );
              })}
            </TabsList>

            {locales.map((locale) => {
              const isDefault = locale === DEFAULT_ASSET_LOCALE;
              const ldraft = isDefault
                ? { title: draft.title, description: draft.description }
                : draft.locales[locale];
              const g = isDefault
                ? null
                : { title: draft.title, description: draft.description };
              const prefix = `as-${locale}`;

              return (
                <TabsContent key={locale} value={locale} className="pt-2">
                  <FieldGroup>
                    {!isDefault && (
                      <FieldDescription className="text-xs">
                        Kosongkan field untuk fallback ke konten default (ID).
                        Placeholder menampilkan teks default saat ini.
                      </FieldDescription>
                    )}

                    <Field data-invalid={isDefault && Boolean(fieldErrors.title)}>
                      <FieldLabel htmlFor={`${prefix}-title`}>
                        Title {isDefault && "*"}
                      </FieldLabel>
                      <Input
                        id={`${prefix}-title`}
                        value={ldraft.title}
                        onChange={(e) =>
                          updateLocale(locale, "title", e.target.value)
                        }
                        placeholder={g?.title || "Judul aset..."}
                      />
                      {isDefault && <FieldError>{fieldErrors.title}</FieldError>}
                    </Field>

                    <Field>
                      <FieldLabel htmlFor={`${prefix}-description`}>
                        Description
                      </FieldLabel>
                      <Textarea
                        id={`${prefix}-description`}
                        rows={2}
                        value={ldraft.description}
                        onChange={(e) =>
                          updateLocale(locale, "description", e.target.value)
                        }
                        placeholder={
                          g?.description || "Deskripsi singkat opsional..."
                        }
                      />
                    </Field>
                  </FieldGroup>
                </TabsContent>
              );
            })}
          </Tabs>
        </FieldGroup>

        <Separator />

        {/* Aksi */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ExternalLink className="size-3.5" />
            {draft.fileUrl ? (
              <a
                href={draft.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="max-w-56 truncate hover:underline"
              >
                {draft.fileUrl}
              </a>
            ) : (
              <span>URL file belum diisi</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 />
                Hapus
              </Button>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Hapus aset ini?</AlertDialogTitle>
                  <AlertDialogDescription asChild>
                    <div className="space-y-2">
                      <p>
                        Aset <strong>{draft.title || "Untitled"}</strong> (
                        {TYPE_LABELS[draft.type]}) beserta{" "}
                        <strong>
                          seluruh {translationCount} terjemahannya
                        </strong>{" "}
                        akan dihapus permanen dan tidak dapat dikembalikan.
                        File di hosting eksternal tidak ikut terhapus.
                      </p>
                      {deleteError && (
                        <p className="text-destructive">{deleteError}</p>
                      )}
                    </div>
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel disabled={isDeleting}>
                    Batal
                  </AlertDialogCancel>
                  <AlertDialogAction
                    disabled={isDeleting}
                    onClick={(e) => {
                      e.preventDefault();
                      void handleDelete();
                    }}
                  >
                    {isDeleting ? "Menghapus…" : "Hapus Permanen"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <Button
              type="button"
              size="sm"
              onClick={handleSave}
              disabled={!isDirty || saveState === "saving"}
            >
              <Save />
              {saveState === "saving" ? "Menyimpan…" : "Simpan"}
            </Button>
          </div>
        </div>

        {formError && (
          <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {formError}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
