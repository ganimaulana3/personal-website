"use client";

import { useMemo, useState } from "react";
import { cn } from "cn";
import { Copy, ExternalLink, Globe, Save, Trash2 } from "lucide-react";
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
  DEFAULT_LINK_LOCALE,
  LINK_ICON_KEYS,
  LOCALE_META,
  type LinkItemData,
  type LinkLocaleStatus,
} from "@/lib/links";
import { linkIcons } from "@/components/links/linkIcons";
import {
  deleteLinkItemAction,
  saveLinkItemAction,
} from "@/app/admin/(dashboard)/links/actions";
import type { LinkItemPayload } from "@/app/admin/(dashboard)/links/types";

const STATUS_DOT: Record<LinkLocaleStatus, string> = {
  complete: "bg-emerald-500",
  partial: "bg-amber-500",
  missing: "bg-muted-foreground/30",
};

const ICON_LABELS: Record<string, string> = {
  github: "GitHub",
  linkedin: "LinkedIn",
  instagram: "Instagram",
  tiktok: "TikTok",
  youtube: "YouTube",
  discord: "Discord",
  globe: "Globe (default)",
};

interface LocaleDraft {
  title: string;
  description: string;
}

interface LinkDraft {
  title: string;
  description: string;
  url: string;
  iconKey: string;
  isActive: boolean;
  locales: Record<Locale, LocaleDraft>;
}

type SaveState = "idle" | "saving" | "saved" | "error";

function emptyLocaleDraft(): LocaleDraft {
  return { title: "", description: "" };
}

function toDraft(item: LinkItemData): LinkDraft {
  const localesDraft = {} as Record<Locale, LocaleDraft>;
  for (const locale of locales) {
    localesDraft[locale] = emptyLocaleDraft();
  }
  for (const t of item.translations) {
    localesDraft[t.locale] = {
      title: t.title ?? "",
      description: t.description ?? "",
    };
  }
  return {
    title: item.title,
    description: item.description ?? "",
    url: item.url,
    iconKey: item.iconKey ?? "globe",
    isActive: item.isActive,
    locales: localesDraft,
  };
}

function draftJson(draft: LinkDraft): string {
  return JSON.stringify(draft);
}

function toPayload(id: string, draft: LinkDraft): LinkItemPayload {
  const translations: LinkItemPayload["translations"] = {};
  for (const locale of locales) {
    if (locale === DEFAULT_LINK_LOCALE) continue;
    translations[locale] = { ...draft.locales[locale] };
  }
  return {
    id,
    title: draft.title,
    description: draft.description,
    url: draft.url,
    iconKey: draft.iconKey === "globe" ? null : draft.iconKey,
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

export function LinkEditor({
  item,
  onSaved,
  onDeleted,
}: {
  item: LinkItemData;
  onSaved: (item: LinkItemData) => void;
  onDeleted: (id: string) => void;
}) {
  const [draft, setDraft] = useState<LinkDraft>(() => toDraft(item));
  const [activeLocale, setActiveLocale] = useState<Locale>(DEFAULT_LINK_LOCALE);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<"title" | "url" | "iconKey" | "description", string>>
  >({});
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [savedJson, setSavedJson] = useState(() => draftJson(toDraft(item)));

  const currentJson = useMemo(() => draftJson(draft), [draft]);
  const isDirty = currentJson !== savedJson;

  function patch(partial: Partial<LinkDraft>) {
    setSaveState("idle");
    setDraft((p) => ({ ...p, ...partial }));
  }

  function updateLocale(
    locale: Locale,
    field: keyof LocaleDraft,
    value: string
  ) {
    setSaveState("idle");
    if (locale === DEFAULT_LINK_LOCALE) {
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

  function localeStatus(locale: Locale): LinkLocaleStatus {
    if (locale === DEFAULT_LINK_LOCALE) {
      return draft.title.trim() ? "complete" : "missing";
    }
    const l = draft.locales[locale];
    if (!l.title.trim() && !l.description.trim()) return "missing";
    return l.title.trim() ? "complete" : "partial";
  }

  async function handleSave() {
    setSaveState("saving");
    setFieldErrors({});
    setFormError(null);
    const res = await saveLinkItemAction(toPayload(item.id, draft));

    if (!res.ok) {
      setSaveState("error");
      setFieldErrors(res.fieldErrors ?? {});
      setFormError(res.fieldErrors ? null : res.error);
      return;
    }

    const normalized = toDraft(res.item);
    const normalizedJson = draftJson(normalized);
    setSavedJson(normalizedJson);
    setDraft(normalized);
    setSaveState("saved");
    onSaved(res.item);
  }

  async function handleDelete() {
    setIsDeleting(true);
    setDeleteError(null);
    const res = await deleteLinkItemAction(item.id);
    setIsDeleting(false);
    if (!res.ok) {
      setDeleteError(res.error);
      return;
    }
    setDeleteOpen(false);
    onDeleted(item.id);
  }

  const translationCount = item.translations.length;
  const activeIsDefault = activeLocale === DEFAULT_LINK_LOCALE;
  const PreviewIcon = linkIcons[draft.iconKey.toLowerCase()] ?? Globe;

  return (
    <Card>
      <CardHeader className="border-b">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CardTitle className="truncate">
              {draft.title.trim() || "Untitled"}
            </CardTitle>
            <Badge variant="secondary" className="gap-1">
              <PreviewIcon className="size-3" />
              {ICON_LABELS[draft.iconKey] ?? draft.iconKey}
            </Badge>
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
          Link ini tampil di halaman /links. Field kosong pada locale
          non-default akan fallback ke konten default (ID).
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6 pt-6">
        {/* Zona Global — berlaku untuk semua bahasa */}
        <FieldGroup>
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Informasi Umum
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field data-invalid={Boolean(fieldErrors.url)}>
              <FieldLabel htmlFor="lk-url">URL</FieldLabel>
              <Input
                id="lk-url"
                value={draft.url}
                onChange={(e) => patch({ url: e.target.value })}
                placeholder="https://..."
              />
              <FieldError>{fieldErrors.url}</FieldError>
            </Field>

            <Field data-invalid={Boolean(fieldErrors.iconKey)}>
              <FieldLabel>Icon</FieldLabel>
              <Select
                value={draft.iconKey}
                onValueChange={(v) => patch({ iconKey: v })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LINK_ICON_KEYS.map((key) => (
                    <SelectItem key={key} value={key}>
                      {ICON_LABELS[key] ?? key}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError>{fieldErrors.iconKey}</FieldError>
            </Field>
          </div>

          <Field>
            <div className="flex items-center justify-between gap-4 rounded-lg border bg-muted/30 px-3.5 py-2.5">
              <div className="space-y-0.5">
                <FieldLabel htmlFor="lk-active" className="cursor-pointer">
                  Aktif
                </FieldLabel>
                <FieldDescription className="text-xs">
                  Link nonaktif disembunyikan dari halaman /links.
                </FieldDescription>
              </div>
              <Switch
                id="lk-active"
                checked={draft.isActive}
                onCheckedChange={(v) => patch({ isActive: v })}
              />
            </div>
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
                    {locale === DEFAULT_LINK_LOCALE && (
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
              const isDefault = locale === DEFAULT_LINK_LOCALE;
              const ldraft = isDefault
                ? { title: draft.title, description: draft.description }
                : draft.locales[locale];
              const g = isDefault
                ? null
                : { title: draft.title, description: draft.description };
              const prefix = `lk-${locale}`;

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
                        placeholder={g?.title || "Judul link..."}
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
            {draft.url ? (
              <a
                href={draft.url}
                target="_blank"
                rel="noopener noreferrer"
                className="max-w-56 truncate hover:underline"
              >
                {draft.url}
              </a>
            ) : (
              <span>URL belum diisi</span>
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
                  <AlertDialogTitle>Hapus link ini?</AlertDialogTitle>
                  <AlertDialogDescription asChild>
                    <div className="space-y-2">
                      <p>
                        Link <strong>{draft.title || "Untitled"}</strong> (
                        {draft.url || "tanpa URL"}) beserta{" "}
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
