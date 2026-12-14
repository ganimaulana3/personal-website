"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Globe,
  ImagePlus,
  Loader2,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { slugify } from "@/components/admin/projects/slugify";
import { uploadProjectImage } from "@/components/admin/projects/useImageUpload";
import { RichTextEditor } from "@/components/admin/articles/RichTextEditor";
import {
  deleteArticleAction,
  saveArticleAction,
} from "@/app/admin/(dashboard)/articles/actions";
import {
  ARTICLE_LOCALES,
  type ArticleFormPayload,
  type ArticleTranslationInput,
} from "@/app/admin/(dashboard)/articles/types";
import {
  ARTICLE_CATEGORIES,
  type ArticleCategory,
  type ArticleStatus,
} from "@/lib/articles";
import type { Locale } from "@/lib/i18n";

const LOCALE_META: Record<Locale, { code: string; label: string }> = {
  id: { code: "ID", label: "Indonesia" },
  en: { code: "EN", label: "English" },
  jp: { code: "JP", label: "日本語" },
};

const CATEGORY_LABELS: Record<ArticleCategory, string> = {
  tutorial: "Tutorial",
  "case-study": "Case Study",
  news: "News / Update",
};

// publishedAt disimpan sebagai ISO instant; input datetime-local butuh
// format lokal browser ("YYYY-MM-DDTHH:mm").
function toLocalInputValue(iso: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function toIsoInstant(localValue: string): string {
  if (!localValue) return "";
  const date = new Date(localValue);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

interface ArticleEditorProps {
  initialData: ArticleFormPayload;
  projectSuggestions?: { slug: string; title: string }[];
}

export function ArticleEditor({
  initialData,
  projectSuggestions = [],
}: ArticleEditorProps) {
  const router = useRouter();
  const isNew = !initialData.id;

  const [form, setForm] = React.useState<ArticleFormPayload>({
    ...initialData,
    publishedAt: toLocalInputValue(initialData.publishedAt),
  });
  const [tagsInput, setTagsInput] = React.useState(
    initialData.tags.join(", ")
  );
  const [slugLocked, setSlugLocked] = React.useState(Boolean(initialData.id));
  const [saving, setSaving] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);
  const [uploadingCover, setUploadingCover] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [savedMsg, setSavedMsg] = React.useState<string | null>(null);
  const coverInputRef = React.useRef<HTMLInputElement>(null);

  function updateField<K extends keyof ArticleFormPayload>(
    key: K,
    value: ArticleFormPayload[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function updateTranslation(
    locale: Locale,
    patch: Partial<Omit<ArticleTranslationInput, "locale">>
  ) {
    setForm((prev) => ({
      ...prev,
      translations: {
        ...prev.translations,
        [locale]: {
          ...prev.translations[locale],
          ...patch,
        },
      },
    }));
  }

  function handleTitleChange(nextTitle: string) {
    setForm((prev) => ({
      ...prev,
      title: nextTitle,
      slug: slugLocked ? prev.slug : slugify(nextTitle),
    }));
  }

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadingCover(true);
    setError(null);
    try {
      const url = await uploadProjectImage(file);
      updateField("coverImage", url);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengunggah cover image."
      );
    } finally {
      setUploadingCover(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedMsg(null);

    const parsedTags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const res = await saveArticleAction({
      ...form,
      tags: parsedTags,
      publishedAt: toIsoInstant(form.publishedAt),
    });

    setSaving(false);

    if (!res.ok) {
      setError(res.error ?? "Gagal menyimpan artikel.");
      return;
    }

    setSavedMsg("Artikel berhasil disimpan.");
    if (isNew && res.id) {
      router.replace(`/admin/articles/${res.id}`);
    } else {
      router.refresh();
    }
  }

  async function handleDelete() {
    if (!form.id) return;
    if (
      !window.confirm(
        `Hapus artikel "${form.title || form.slug}"? Tindakan ini permanen.`
      )
    ) {
      return;
    }
    setDeleting(true);
    const res = await deleteArticleAction(form.id);
    setDeleting(false);
    if (res.ok) {
      router.push("/admin/articles");
      router.refresh();
    } else {
      setError(res.error ?? "Gagal menghapus artikel.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Link
            href="/admin/articles"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Kembali ke daftar artikel
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">
            {isNew ? "New Article" : `Edit: ${form.title || form.slug}`}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {!isNew && form.status === "published" && (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/articles/${form.slug}`} target="_blank">
                Lihat Publik
              </Link>
            </Button>
          )}
          {!isNew && (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={deleting}
              onClick={handleDelete}
            >
              {deleting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Trash2 className="size-4" />
              )}
              Hapus
            </Button>
          )}
          <Button type="submit" disabled={saving}>
            {saving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            Simpan
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}
      {savedMsg && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600 dark:text-emerald-400">
          {savedMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Informasi Utama</CardTitle>
              <CardDescription>
                Judul, slug URL, dan ringkasan default artikel.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 pt-4">
              <Field>
                <FieldLabel htmlFor="article-title">Judul Utama *</FieldLabel>
                <Input
                  id="article-title"
                  value={form.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Mis. Panduan Slowed + Reverb di Browser"
                  required
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="article-slug">Slug URL *</FieldLabel>
                <Input
                  id="article-slug"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugLocked(true);
                    updateField("slug", slugify(e.target.value));
                  }}
                  placeholder="panduan-slowed-reverb-di-browser"
                  required
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="article-excerpt">
                  Excerpt / Ringkasan
                </FieldLabel>
                <Textarea
                  id="article-excerpt"
                  value={form.excerpt}
                  onChange={(e) => updateField("excerpt", e.target.value)}
                  placeholder="Ringkasan singkat untuk card artikel dan meta description."
                  rows={3}
                />
              </Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b">
              <div className="flex items-center gap-2">
                <Globe className="size-4 text-muted-foreground" />
                <CardTitle>Konten & Terjemahan</CardTitle>
              </div>
              <CardDescription>
                Isi konten artikel per bahasa (ID sebagai utama, EN & JP
                opsional).
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <Tabs defaultValue="id">
                <TabsList className="w-full justify-start sm:w-fit">
                  {ARTICLE_LOCALES.map((locale) => {
                    const meta = LOCALE_META[locale];
                    const t = form.translations[locale];
                    const filled = Boolean(
                      t.title.trim() || t.excerpt.trim() || t.content.trim()
                    );
                    return (
                      <TabsTrigger key={locale} value={locale} className="gap-2">
                        <span className="font-semibold">{meta.code}</span>
                        <span className="hidden text-xs text-muted-foreground sm:inline">
                          {meta.label}
                        </span>
                        <span
                          className={`size-1.5 rounded-full ${
                            filled ? "bg-emerald-500" : "bg-muted-foreground/30"
                          }`}
                        />
                      </TabsTrigger>
                    );
                  })}
                </TabsList>

                {ARTICLE_LOCALES.map((locale) => {
                  const t = form.translations[locale];
                  const prefix = `article-translation-${locale}`;

                  return (
                    <TabsContent
                      key={locale}
                      value={locale}
                      className="space-y-4 pt-3"
                    >
                      <Field>
                        <FieldLabel htmlFor={`${prefix}-title`}>
                          Title ({locale.toUpperCase()})
                        </FieldLabel>
                        <Input
                          id={`${prefix}-title`}
                          value={t.title}
                          onChange={(e) =>
                            updateTranslation(locale, { title: e.target.value })
                          }
                          placeholder={
                            locale === "id"
                              ? "Kosongkan untuk memakai Judul Utama"
                              : "Terjemahan judul (opsional)"
                          }
                        />
                      </Field>

                      <Field>
                        <FieldLabel htmlFor={`${prefix}-excerpt`}>
                          Excerpt ({locale.toUpperCase()})
                        </FieldLabel>
                        <Textarea
                          id={`${prefix}-excerpt`}
                          value={t.excerpt}
                          onChange={(e) =>
                            updateTranslation(locale, {
                              excerpt: e.target.value,
                            })
                          }
                          placeholder={
                            locale === "id"
                              ? "Kosongkan untuk memakai Excerpt utama"
                              : "Terjemahan ringkasan (opsional)"
                          }
                          rows={2}
                        />
                      </Field>

                      <Field>
                        <FieldLabel>
                          Konten Artikel ({locale.toUpperCase()})
                        </FieldLabel>
                        <RichTextEditor
                          value={t.content}
                          onChange={(html) =>
                            updateTranslation(locale, { content: html })
                          }
                        />
                      </Field>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Field>
                          <FieldLabel htmlFor={`${prefix}-seo-title`}>
                            SEO Title
                          </FieldLabel>
                          <Input
                            id={`${prefix}-seo-title`}
                            value={t.seoTitle}
                            onChange={(e) =>
                              updateTranslation(locale, {
                                seoTitle: e.target.value,
                              })
                            }
                            placeholder="Opsional (fallback ke Title)"
                          />
                        </Field>
                        <Field>
                          <FieldLabel htmlFor={`${prefix}-seo-desc`}>
                            SEO Description
                          </FieldLabel>
                          <Input
                            id={`${prefix}-seo-desc`}
                            value={t.seoDesc}
                            onChange={(e) =>
                              updateTranslation(locale, {
                                seoDesc: e.target.value,
                              })
                            }
                            placeholder="Opsional (fallback ke Excerpt)"
                          />
                        </Field>
                      </div>
                    </TabsContent>
                  );
                })}
              </Tabs>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Publikasi & Pengaturan</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 pt-4">
              <Field>
                <FieldLabel>Status</FieldLabel>
                <Select
                  value={form.status}
                  onValueChange={(v) =>
                    updateField("status", v as ArticleStatus)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="article-published-at">
                  Tanggal Publish
                </FieldLabel>
                <Input
                  id="article-published-at"
                  type="datetime-local"
                  value={form.publishedAt}
                  onChange={(e) => updateField("publishedAt", e.target.value)}
                  suppressHydrationWarning
    />
              </Field>

              <Field>
                <FieldLabel>Kategori</FieldLabel>
                <Select
                  value={form.category}
                  onValueChange={(v) =>
                    updateField("category", v as ArticleCategory)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ARTICLE_CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {CATEGORY_LABELS[cat]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="article-tags">
                  Tags (pisahkan koma)
                </FieldLabel>
                <Input
                  id="article-tags"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="web-audio, nextjs, tutorial"
                />
              </Field>

              <div className="flex items-center justify-between rounded-lg border px-3 py-2.5">
                <div>
                  <p className="text-sm font-medium">Featured</p>
                  <p className="text-xs text-muted-foreground">
                    Tampilkan di urutan atas
                  </p>
                </div>
                <Switch
                  checked={form.isFeatured}
                  onCheckedChange={(v) => updateField("isFeatured", v)}
                />
              </div>

              <Field>
                <FieldLabel htmlFor="article-sort">Sort Order</FieldLabel>
                <Input
                  id="article-sort"
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) =>
                    updateField("sortOrder", Number(e.target.value) || 0)
                  }
                />
              </Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b">
              <CardTitle>Cover Image</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-4">
              {form.coverImage ? (
                <div className="relative aspect-[16/9] overflow-hidden rounded-lg border bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={form.coverImage}
                    alt="Cover preview"
                    className="size-full object-cover"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon-xs"
                    className="absolute right-2 top-2"
                    onClick={() => updateField("coverImage", "")}
                  >
                    <X className="size-3.5" />
                  </Button>
                </div>
              ) : null}

              <div className="flex gap-2">
                <Input
                  value={form.coverImage}
                  onChange={(e) => updateField("coverImage", e.target.value)}
                  placeholder="https://... atau upload"
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={uploadingCover}
                  onClick={() => coverInputRef.current?.click()}
                >
                  {uploadingCover ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <ImagePlus className="size-4" />
                  )}
                </Button>
              </div>
              <input
                ref={coverInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={handleCoverUpload}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b">
              <CardTitle>Tautan Terkait (CTA)</CardTitle>
              <CardDescription>
                Opsional: tampilkan kartu CTA di bawah artikel.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 pt-4">
              <Field>
                <FieldLabel htmlFor="article-related-tool">
                  Related Tool Slug
                </FieldLabel>
                <Input
                  id="article-related-tool"
                  value={form.relatedTool}
                  onChange={(e) => updateField("relatedTool", e.target.value)}
                  placeholder="slowed-reverb"
                  list="article-tool-list"
                />
                <datalist id="article-tool-list">
                  <option value="slowed-reverb" />
                </datalist>
              </Field>

              <Field>
                <FieldLabel htmlFor="article-related-project">
                  Related Project Slug
                </FieldLabel>
                <Input
                  id="article-related-project"
                  value={form.relatedProjectSlug}
                  onChange={(e) =>
                    updateField("relatedProjectSlug", e.target.value)
                  }
                  placeholder="slug-proyek"
                  list="article-project-list"
                />
                {projectSuggestions.length > 0 && (
                  <datalist id="article-project-list">
                    {projectSuggestions.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.title}
                      </option>
                    ))}
                  </datalist>
                )}
              </Field>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
