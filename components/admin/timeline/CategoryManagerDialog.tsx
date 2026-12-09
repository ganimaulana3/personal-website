"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Award,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { locales, type Locale } from "@/lib/i18n";
import {
  DEFAULT_TIMELINE_LOCALE,
  LOCALE_META,
  resolveCategoryLabel,
  type TimelineCategoryData,
} from "@/lib/timeline";
import { getTimelineIcon, TIMELINE_ICONS } from "@/lib/timeline-icons";
import {
  createCategoryAction,
  deleteCategoryAction,
  reorderCategoriesAction,
  saveCategoryAction,
} from "@/app/admin/(dashboard)/timeline/categories-actions";

interface CategoryFormState {
  id: string | null; // null = create mode
  slug: string;
  slugTouched: boolean;
  icon: string;
  showCertificate: boolean;
  labels: Record<Locale, string>;
}

function toSlug(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function emptyForm(): CategoryFormState {
  const labels = {} as Record<Locale, string>;
  for (const locale of locales) labels[locale] = "";
  return {
    id: null,
    slug: "",
    slugTouched: false,
    icon: "folder",
    showCertificate: false,
    labels,
  };
}

function formFromCategory(cat: TimelineCategoryData): CategoryFormState {
  const labels = {} as Record<Locale, string>;
  for (const locale of locales) {
    labels[locale] =
      cat.translations.find((t) => t.locale === locale)?.label ?? "";
  }
  return {
    id: cat.id,
    slug: cat.slug,
    slugTouched: true,
    icon: cat.icon,
    showCertificate: cat.showCertificate,
    labels,
  };
}

export function CategoryManagerDialog({
  open,
  onOpenChange,
  categories,
  itemCounts,
  onCategoriesChange,
  onCategoryRenamed,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: TimelineCategoryData[];
  itemCounts: Record<string, number>;
  onCategoriesChange: (next: TimelineCategoryData[]) => void;
  onCategoryRenamed: (oldSlug: string, newSlug: string) => void;
}) {
  const [form, setForm] = useState<CategoryFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<"slug" | "icon" | "label", string>>
  >({});

  function openCreate() {
    setError(null);
    setFieldErrors({});
    setForm(emptyForm());
  }

  function openEdit(cat: TimelineCategoryData) {
    setError(null);
    setFieldErrors({});
    setForm(formFromCategory(cat));
  }

  function closeForm() {
    setForm(null);
    setError(null);
    setFieldErrors({});
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;

    setSaving(true);
    setError(null);
    setFieldErrors({});

    const payload = {
      slug: form.slug,
      icon: form.icon,
      showCertificate: form.showCertificate,
      labels: form.labels,
    };

    const res = form.id
      ? await saveCategoryAction(form.id, payload)
      : await createCategoryAction(payload);

    setSaving(false);

    if (!res.ok) {
      setError(res.error);
      setFieldErrors(res.fieldErrors ?? {});
      return;
    }

    if (form.id) {
      onCategoriesChange(
        categories.map((c) => (c.id === res.category.id ? res.category : c))
      );
      if (res.previousSlug && res.previousSlug !== res.category.slug) {
        onCategoryRenamed(res.previousSlug, res.category.slug);
      }
    } else {
      onCategoriesChange([...categories, res.category]);
    }

    closeForm();
  }

  async function handleDelete(cat: TimelineCategoryData) {
    setBusyId(cat.id);
    setError(null);
    const res = await deleteCategoryAction(cat.id);
    setBusyId(null);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    onCategoriesChange(categories.filter((c) => c.id !== cat.id));
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= categories.length) return;

    const next = [...categories];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    const reindexed = next.map((c, i) => ({ ...c, sortOrder: i }));

    const snapshot = categories;
    onCategoriesChange(reindexed);

    const res = await reorderCategoriesAction(reindexed.map((c) => c.id));
    if (!res.ok) {
      onCategoriesChange(snapshot);
      setError(res.error);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) closeForm();
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Kelola Kategori Timeline</DialogTitle>
          <DialogDescription>
            Tambah, ubah, atau atur urutan tab kategori yang tampil di halaman
            Journey.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}

        {form ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <FieldGroup>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {locales.map((locale) => {
                  const isDefault = locale === DEFAULT_TIMELINE_LOCALE;
                  return (
                    <Field
                      key={locale}
                      data-invalid={Boolean(isDefault && fieldErrors.label)}
                    >
                      <FieldLabel htmlFor={`cat-label-${locale}`}>
                        Label ({LOCALE_META[locale].code})
                        {isDefault ? " *" : ""}
                      </FieldLabel>
                      <Input
                        id={`cat-label-${locale}`}
                        value={form.labels[locale]}
                        onChange={(e) => {
                          const val = e.target.value;
                          setForm((prev) => {
                            if (!prev) return prev;
                            const nextLabels = {
                              ...prev.labels,
                              [locale]: val,
                            };
                            const nextSlug =
                              isDefault && !prev.slugTouched && !prev.id
                                ? toSlug(val)
                                : prev.slug;
                            return {
                              ...prev,
                              labels: nextLabels,
                              slug: nextSlug,
                            };
                          });
                        }}
                        placeholder={
                          isDefault ? "Mis. Portfolio" : "Opsional (fallback)"
                        }
                      />
                      {isDefault && <FieldError>{fieldErrors.label}</FieldError>}
                    </Field>
                  );
                })}
              </div>

              <Field data-invalid={Boolean(fieldErrors.slug)}>
                <FieldLabel htmlFor="cat-slug">Slug *</FieldLabel>
                <Input
                  id="cat-slug"
                  value={form.slug}
                  onChange={(e) =>
                    setForm((prev) =>
                      prev
                        ? { ...prev, slug: e.target.value, slugTouched: true }
                        : prev
                    )
                  }
                  placeholder="mis. portfolio"
                />
                <FieldError>{fieldErrors.slug}</FieldError>
                <FieldDescription>
                  {form.id && (itemCounts[form.slug] ?? 0) > 0
                    ? "Mengubah slug akan otomatis memperbarui item yang memakai kategori ini."
                    : "Identifier unik (huruf kecil, angka, tanda hubung)."}
                </FieldDescription>
              </Field>

              <Field data-invalid={Boolean(fieldErrors.icon)}>
                <FieldLabel>Icon</FieldLabel>
                <div className="grid grid-cols-7 gap-2">
                  {TIMELINE_ICONS.map((opt) => {
                    const Icon = opt.icon;
                    const active = form.icon === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        title={opt.label}
                        onClick={() =>
                          setForm((prev) =>
                            prev ? { ...prev, icon: opt.key } : prev
                          )
                        }
                        className={cn(
                          "flex h-10 cursor-pointer items-center justify-center rounded-lg border transition-colors",
                          active
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                        )}
                      >
                        <Icon className="size-4" />
                      </button>
                    );
                  })}
                </div>
                <FieldError>{fieldErrors.icon}</FieldError>
              </Field>

              <div className="flex items-center justify-between rounded-lg border p-3">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">Tampilkan Tombol Sertifikat</p>
                  <p className="text-xs text-muted-foreground">
                    Aktifkan jika item dalam kategori ini menampilkan tombol
                    &quot;Lihat Sertifikat&quot; di halaman Journey.
                  </p>
                </div>
                <Switch
                  checked={form.showCertificate}
                  onCheckedChange={(checked) =>
                    setForm((prev) =>
                      prev ? { ...prev, showCertificate: checked } : prev
                    )
                  }
                />
              </div>
            </FieldGroup>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={closeForm}
                disabled={saving}
              >
                Batal
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="size-4 animate-spin" />}
                {form.id ? "Simpan Kategori" : "Tambah Kategori"}
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-3">
            <div className="flex justify-end">
              <Button size="sm" onClick={openCreate}>
                <Plus className="size-4" />
                Tambah Kategori
              </Button>
            </div>

            <div className="divide-y rounded-lg border">
              {categories.length === 0 ? (
                <p className="p-4 text-center text-sm text-muted-foreground">
                  Belum ada kategori.
                </p>
              ) : (
                categories.map((cat, index) => {
                  const Icon = getTimelineIcon(cat.icon);
                  const count = itemCounts[cat.slug] ?? 0;
                  const label = resolveCategoryLabel(cat, DEFAULT_TIMELINE_LOCALE);
                  const isBusy = busyId === cat.id;

                  return (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between gap-3 p-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                          <Icon className="size-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-sm font-semibold">
                              {label}
                            </span>
                            <Badge variant="outline" className="font-mono text-[10px]">
                              {cat.slug}
                            </Badge>
                            <Badge variant="secondary" className="text-[10px]">
                              {count} item
                            </Badge>
                            {cat.showCertificate && (
                              <Badge
                                variant="secondary"
                                className="gap-1 text-[10px]"
                              >
                                <Award className="size-3" />
                                Sertifikat
                              </Badge>
                            )}
                          </div>
                          <p className="truncate text-xs text-muted-foreground">
                            {locales
                              .map(
                                (loc) =>
                                  `${LOCALE_META[loc].code}: ${
                                    cat.translations.find(
                                      (t) => t.locale === loc
                                    )?.label || "—"
                                  }`
                              )
                              .join(" • ")}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={index === 0 || isBusy}
                          onClick={() => handleMove(index, -1)}
                          title="Geser ke atas"
                        >
                          <ArrowUp className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={index === categories.length - 1 || isBusy}
                          onClick={() => handleMove(index, 1)}
                          title="Geser ke bawah"
                        >
                          <ArrowDown className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={isBusy}
                          onClick={() => openEdit(cat)}
                          title="Edit kategori"
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={count > 0 || isBusy}
                          onClick={() => handleDelete(cat)}
                          title={
                            count > 0
                              ? `Tidak dapat dihapus — masih dipakai ${count} item`
                              : "Hapus kategori"
                          }
                          className="text-destructive hover:text-destructive"
                        >
                          {isBusy ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <Trash2 className="size-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
