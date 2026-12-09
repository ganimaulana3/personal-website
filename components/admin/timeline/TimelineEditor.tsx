"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "cn";
import { Copy, ExternalLink, Loader2, Trash2, Upload, X } from "lucide-react";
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
  DEFAULT_TIMELINE_LOCALE,
  LOCALE_META,
  resolveCategoryLabel,
  type TimelineCategoryData,
  type TimelineItemData,
  type TimelineLocaleStatus,
  type TimelineType,
} from "@/lib/timeline";
import {
  deleteTimelineItemAction,
  saveTimelineItemAction,
} from "@/app/admin/(dashboard)/timeline/actions";
import type { TimelineItemPayload } from "@/app/admin/(dashboard)/timeline/types";

const STATUS_DOT: Record<TimelineLocaleStatus, string> = {
  complete: "bg-emerald-500",
  partial: "bg-amber-500",
  missing: "bg-muted-foreground/30",
};

interface LocaleDraft {
  title: string;
  subtitle: string;
  description: string;
}

interface TimelineDraft {
  type: TimelineType;
  year: string;
  title: string;
  subtitle: string;
  description: string;
  certificateUrl: string;
  locales: Record<Locale, LocaleDraft>;
}

type SaveState = "idle" | "saving" | "saved" | "error";

function emptyLocaleDraft(): LocaleDraft {
  return { title: "", subtitle: "", description: "" };
}

function toDraft(item: TimelineItemData): TimelineDraft {
  const localesDraft = {} as Record<Locale, LocaleDraft>;
  for (const locale of locales) {
    localesDraft[locale] = emptyLocaleDraft();
  }
  for (const t of item.translations) {
    localesDraft[t.locale] = {
      title: t.title ?? "",
      subtitle: t.subtitle ?? "",
      description: t.description ?? "",
    };
  }
  return {
    type: item.type,
    year: item.year,
    title: item.title,
    subtitle: item.subtitle ?? "",
    description: item.description ?? "",
    certificateUrl: item.certificateUrl ?? "",
    locales: localesDraft,
  };
}

function draftJson(draft: TimelineDraft): string {
  return JSON.stringify(draft);
}

function toPayload(id: string, draft: TimelineDraft): TimelineItemPayload {
  const translations: TimelineItemPayload["translations"] = {};
  for (const locale of locales) {
    if (locale === DEFAULT_TIMELINE_LOCALE) continue;
    translations[locale] = { ...draft.locales[locale] };
  }
  return {
    id,
    type: draft.type,
    year: draft.year,
    title: draft.title,
    subtitle: draft.subtitle,
    description: draft.description,
    certificateUrl: draft.certificateUrl,
    translations,
  };
}

const SAVE_LABEL: Record<SaveState, string> = {
  idle: "Belum ada perubahan",
  saving: "Menyimpan…",
  saved: "Tersimpan",
  error: "Gagal menyimpan",
};

export function TimelineEditor({
  item,
  categories,
  onSaved,
  onDeleted,
}: {
  item: TimelineItemData;
  categories: TimelineCategoryData[];
  onSaved: (item: TimelineItemData) => void;
  onDeleted: (id: string) => void;
}) {
  const categoryLabel = resolveCategoryLabel(
    categories.find((c) => c.slug === item.type),
    DEFAULT_TIMELINE_LOCALE,
    item.type
  );
  const [draft, setDraft] = useState<TimelineDraft>(() => toDraft(item));
  const [activeLocale, setActiveLocale] = useState<Locale>(DEFAULT_TIMELINE_LOCALE);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<"year" | "title" | "type", string>>
  >({});
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isUploadingCert, setIsUploadingCert] = useState(false);
  const [certUploadError, setCertUploadError] = useState<string | null>(null);
  const certFileInputRef = useRef<HTMLInputElement | null>(null);
  // JSON draft terakhir yang sudah tersimpan di server — baseline untuk dirty check
  const [savedJson, setSavedJson] = useState(() => draftJson(toDraft(item)));

  const draftRef = useRef(draft);
  const savedJsonRef = useRef(savedJson);
  const onSavedRef = useRef(onSaved);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);
  useEffect(() => {
    savedJsonRef.current = savedJson;
  }, [savedJson]);
  useEffect(() => {
    onSavedRef.current = onSaved;
  }, [onSaved]);

  const currentJson = useMemo(() => draftJson(draft), [draft]);
  const isDirty = currentJson !== savedJson;

  async function persist(snapshot: TimelineDraft, snapshotJson: string) {
    setSaveState("saving");
    setFieldErrors({});
    const res = await saveTimelineItemAction(toPayload(item.id, snapshot));

    if (!res.ok) {
      setSaveState("error");
      setFieldErrors(res.fieldErrors ?? {});
      return;
    }

    // Hanya apply hasil server jika user tidak mengetik selama request berjalan
    if (draftJson(draftRef.current) === snapshotJson) {
      const normalized = toDraft(res.item);
      const normalizedJson = draftJson(normalized);
      savedJsonRef.current = normalizedJson;
      setSavedJson(normalizedJson);
      setDraft(normalized);
      setSaveState("saved");
      onSavedRef.current(res.item);
    } else {
      setSaveState("idle");
    }
  }

  // Auto-save debounce 800ms
  useEffect(() => {
    if (currentJson === savedJson) return;
    const snapshot = draft;
    const snapshotJson = currentJson;
    timerRef.current = setTimeout(() => {
      void persist(snapshot, snapshotJson);
    }, 800);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentJson, savedJson]);

  // Flush pending save saat editor unmount (ganti item / pindah halaman)
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      const latest = draftRef.current;
      if (draftJson(latest) !== savedJsonRef.current) {
        void saveTimelineItemAction(toPayload(item.id, latest));
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function updateLocale(
    locale: Locale,
    field: keyof LocaleDraft,
    value: string
  ) {
    setDraft((prev) => {
      if (locale === DEFAULT_TIMELINE_LOCALE) {
        return { ...prev, [field]: value };
      }
      return {
        ...prev,
        locales: {
          ...prev.locales,
          [locale]: { ...prev.locales[locale], [field]: value },
        },
      };
    });
  }

  function copyDefaultToLocale(locale: Locale) {
    setDraft((prev) => ({
      ...prev,
      locales: {
        ...prev.locales,
        [locale]: {
          title: prev.title,
          subtitle: prev.subtitle,
          description: prev.description,
        },
      },
    }));
  }

  // Status badge di tab — dihitung dari draft agar reaktif saat mengetik
  function localeStatus(locale: Locale): TimelineLocaleStatus {
    if (locale === DEFAULT_TIMELINE_LOCALE) {
      return draft.title.trim() ? "complete" : "missing";
    }
    const l = draft.locales[locale];
    if (!l.title.trim() && !l.subtitle.trim() && !l.description.trim()) {
      return "missing";
    }
    return l.title.trim() ? "complete" : "partial";
  }

  async function handleDelete() {
    setIsDeleting(true);
    setDeleteError(null);
    const res = await deleteTimelineItemAction(item.id);
    setIsDeleting(false);
    if (!res.ok) {
      setDeleteError(res.error);
      return;
    }
    setDeleteOpen(false);
    onDeleted(item.id);
  }

  async function handleCertificateUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setIsUploadingCert(true);
    setCertUploadError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", "certificate");

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        setCertUploadError(json.error ?? "Gagal mengunggah sertifikat.");
        return;
      }
      setDraft((p) => ({ ...p, certificateUrl: json.url ?? "" }));
    } catch {
      setCertUploadError("Terjadi kesalahan saat mengunggah sertifikat.");
    } finally {
      setIsUploadingCert(false);
    }
  }

  const translationCount = item.translations.length;
  const activeIsDefault = activeLocale === DEFAULT_TIMELINE_LOCALE;

  return (
    <Card>
      <CardHeader className="border-b">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CardTitle className="truncate">
              {draft.title.trim() || "Untitled"}
            </CardTitle>
            <Badge variant="secondary">
              {resolveCategoryLabel(
                categories.find((c) => c.slug === draft.type),
                DEFAULT_TIMELINE_LOCALE,
                categoryLabel
              )}
            </Badge>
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
          Perubahan tersimpan otomatis. Field kosong pada locale non-default akan
          fallback ke konten default (ID).
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6 pt-6">
        {/* Zona Global — berlaku untuk semua bahasa */}
        <FieldGroup>
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Informasi Umum
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field data-invalid={Boolean(fieldErrors.year)}>
              <FieldLabel htmlFor="tl-year">Year</FieldLabel>
              <Input
                id="tl-year"
                value={draft.year}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, year: e.target.value }))
                }
                placeholder={'2025" / "2023 - 2026'}
              />
              <FieldError>{fieldErrors.year}</FieldError>
              <FieldDescription>
                Format bebas, mis. &quot;2025&quot; atau &quot;2023 - 2026&quot;.
              </FieldDescription>
            </Field>

            <Field data-invalid={Boolean(fieldErrors.type)}>
              <FieldLabel>Type</FieldLabel>
              <Select
                value={draft.type}
                onValueChange={(v) =>
                  setDraft((p) => ({ ...p, type: v as TimelineType }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.slug}>
                      {resolveCategoryLabel(cat, DEFAULT_TIMELINE_LOCALE)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError>{fieldErrors.type}</FieldError>
              <FieldDescription>
                Memindahkan tipe akan menempatkan item di akhir urutan tipe baru.
              </FieldDescription>
            </Field>
          </div>

          <Field data-invalid={Boolean(certUploadError)}>
            <FieldLabel htmlFor="tl-certificate">
              Sertifikat (Opsional)
            </FieldLabel>
            <div className="flex flex-wrap items-center gap-2">
              <Input
                id="tl-certificate"
                value={draft.certificateUrl}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, certificateUrl: e.target.value }))
                }
                placeholder="https://... atau upload gambar / PDF"
                className="min-w-0 flex-1"
              />
              <input
                ref={certFileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
                className="hidden"
                onChange={handleCertificateUpload}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isUploadingCert}
                onClick={() => certFileInputRef.current?.click()}
              >
                {isUploadingCert ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Upload />
                )}
                {isUploadingCert ? "Mengunggah…" : "Upload"}
              </Button>
              {draft.certificateUrl.trim() && (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    asChild
                  >
                    <a
                      href={draft.certificateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink />
                      Lihat
                    </a>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Hapus sertifikat"
                    onClick={() =>
                      setDraft((p) => ({ ...p, certificateUrl: "" }))
                    }
                  >
                    <X />
                  </Button>
                </>
              )}
            </div>
            <FieldError>{certUploadError}</FieldError>
            <FieldDescription>
              Link eksternal atau unggah file gambar (JPG/PNG/WEBP/GIF) atau PDF
              maksimal 10MB.
            </FieldDescription>
          </Field>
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

          <Tabs value={activeLocale} onValueChange={(v) => setActiveLocale(v as Locale)}>
            <TabsList className="w-full justify-start sm:w-fit">
              {locales.map((locale) => {
                const status = localeStatus(locale);
                return (
                  <TabsTrigger key={locale} value={locale} className="gap-2">
                    <span className="font-semibold">{LOCALE_META[locale].code}</span>
                    <span className="hidden text-xs text-muted-foreground sm:inline">
                      {LOCALE_META[locale].label}
                    </span>
                    {locale === DEFAULT_TIMELINE_LOCALE && (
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
              const isDefault = locale === DEFAULT_TIMELINE_LOCALE;
              const ldraft = isDefault
                ? {
                    title: draft.title,
                    subtitle: draft.subtitle,
                    description: draft.description,
                  }
                : draft.locales[locale];
              const g = isDefault
                ? null
                : {
                    title: draft.title,
                    subtitle: draft.subtitle,
                    description: draft.description,
                  };
              const prefix = `tl-${locale}`;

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
                        placeholder={g?.title || "Judul item..."}
                      />
                      {isDefault && <FieldError>{fieldErrors.title}</FieldError>}
                    </Field>

                    <Field>
                      <FieldLabel htmlFor={`${prefix}-subtitle`}>
                        Subtitle
                      </FieldLabel>
                      <Input
                        id={`${prefix}-subtitle`}
                        value={ldraft.subtitle}
                        onChange={(e) =>
                          updateLocale(locale, "subtitle", e.target.value)
                        }
                        placeholder={g?.subtitle || "Instansi / posisi"}
                      />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor={`${prefix}-description`}>
                        Description
                      </FieldLabel>
                      <Textarea
                        id={`${prefix}-description`}
                        rows={4}
                        value={ldraft.description}
                        onChange={(e) =>
                          updateLocale(locale, "description", e.target.value)
                        }
                        placeholder={
                          g?.description ||
                          "Deskripsi detail untuk halaman detail-journey..."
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

        {/* Zona Danger */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            {translationCount > 0
              ? `Item ini memiliki ${translationCount} terjemahan.`
              : "Item ini belum memiliki terjemahan."}
          </p>
          <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 />
              Hapus Item
            </Button>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Hapus item ini?</AlertDialogTitle>
                <AlertDialogDescription asChild>
                  <div className="space-y-2">
                    <p>
                      Item <strong>{draft.title || "Untitled"}</strong> (
                      {draft.year || "tanpa tahun"}) beserta{" "}
                      <strong>
                        seluruh {translationCount} terjemahannya
                      </strong>{" "}
                      akan dihapus permanen dan tidak dapat dikembalikan.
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
        </div>
      </CardContent>
    </Card>
  );
}

