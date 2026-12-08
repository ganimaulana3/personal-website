"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Images,
  Loader2,
  Save,
  Sparkles,
  ListChecks,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { saveProjectAction } from "@/app/admin/(dashboard)/projects/actions";
import type {
  ProjectFormPayload,
  ProjectImageInput,
  ProjectTagInput,
  ProjectFeatureInput,
  ProjectFeatureCategoryInput,
} from "@/app/admin/(dashboard)/projects/types";
import { ContentSection } from "./ContentSection";
import { MediaSection } from "./MediaSection";
import { TagsSection } from "./TagsSection";
import { FeaturesSection } from "./FeaturesSection";
import { SettingsSection } from "./SettingsSection";
import { TranslationsSection } from "./TranslationsSection";

interface ProjectFormProps {
  initialData: ProjectFormPayload;
  tagSuggestions?: string[];
  featureCategories?: ProjectFeatureCategoryInput[];
}

function snapshot(form: ProjectFormPayload) {
  return JSON.stringify({
    ...form,
    images: form.images.map((img) => ({
      id: img.id,
      clientKey: img.clientKey,
      url: img.url,
      alt: img.alt,
      kind: img.kind,
      sortOrder: img.sortOrder,
    })),
    tags: form.tags,
    features: form.features,
  });
}

export function ProjectForm({ initialData, tagSuggestions = [], featureCategories = [] }: ProjectFormProps) {
  const router = useRouter();
  const [form, setForm] = React.useState<ProjectFormPayload>(initialData);
  const [baseline, setBaseline] = React.useState(() => snapshot(initialData));
  const [activeTab, setActiveTab] = React.useState("content");
  const [isPending, startTransition] = React.useTransition();
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<
    Partial<Record<"title" | "slug" | "description" | "category", string>> | undefined
  >(undefined);

  const isDirty = snapshot(form) !== baseline;
  const isEditing = Boolean(form.id);

  React.useEffect(() => {
    if (!isDirty) return;
    function handler(e: BeforeUnloadEvent) {
      e.preventDefault();
    }
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  React.useEffect(() => {
    if (!feedback) return;
    const t = setTimeout(() => setFeedback(null), 5000);
    return () => clearTimeout(t);
  }, [feedback]);

  function updateField(patch: Partial<ProjectFormPayload>) {
    setForm((prev) => ({ ...prev, ...patch }));
    setFeedback(null);
    setFieldErrors(undefined);
  }

  const setImages = React.useCallback(
    (updater: (prev: ProjectImageInput[]) => ProjectImageInput[]) =>
      setForm((prev) => ({ ...prev, images: updater(prev.images) })),
    []
  );
  const setTags = React.useCallback(
    (updater: (prev: ProjectTagInput[]) => ProjectTagInput[]) =>
      setForm((prev) => ({ ...prev, tags: updater(prev.tags) })),
    []
  );
  const setFeatures = React.useCallback(
    (updater: (prev: ProjectFeatureInput[]) => ProjectFeatureInput[]) =>
      setForm((prev) => ({ ...prev, features: updater(prev.features) })),
    []
  );

  function handleCancelClick(e: React.MouseEvent) {
    if (isDirty && !window.confirm("Ada perubahan yang belum disimpan. Tinggalkan halaman?")) {
      e.preventDefault();
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);
    setFieldErrors(undefined);

    startTransition(async () => {
      const result = await saveProjectAction(form);
      if (result.ok && result.project) {
        setForm(result.project);
        setBaseline(snapshot(result.project));
        setFeedback({ type: "success", message: result.message ?? "Tersimpan." });
        if (!isEditing) {
          router.replace(`/admin/projects`);
        }
      } else {
        setFeedback({ type: "error", message: result.error ?? "Gagal menyimpan." });
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
          setActiveTab("content");
        }
      }
    });
  }

  const imageCount = form.images.length;
  const tagCount = form.tags.length;
  const featureCount = form.features.length;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Sticky Action Bar */}
      <div className="sticky top-0 z-20 -mx-1 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-background/95 px-4 py-3 backdrop-blur">
        <div className="flex min-w-0 items-center gap-3">
          <Button variant="ghost" size="icon-sm" asChild>
            <Link href="/admin/projects" onClick={handleCancelClick} aria-label="Back to projects">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-lg font-semibold tracking-tight">
                {isEditing ? form.title || "Edit Project" : "New Project"}
              </h1>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${form.isPublished
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "bg-muted text-muted-foreground"
                  }`}
              >
                {form.isPublished ? "Published" : "Draft"}
              </span>
              {isDirty && (
                <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                  Unsaved
                </span>
              )}
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {isEditing ? `/projects/${form.slug}` : "Project baru — lengkapi semua bagian lalu simpan."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/projects" onClick={handleCancelClick}>
              Cancel
            </Link>
          </Button>
          <Button type="submit" size="sm" disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <Save className="size-4" />
                {isEditing ? "Save Changes" : "Create Project"}
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-sm ${feedback.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
              : "border-destructive/30 bg-destructive/10 text-destructive"
            }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="size-4 shrink-0" />
          ) : (
            <AlertCircle className="size-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main column */}
        <div className="lg:col-span-8">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="content">Content</TabsTrigger>
              <TabsTrigger value="media">
                <Images className="size-3.5" />
                Media ({imageCount})
              </TabsTrigger>
              <TabsTrigger value="tags">
                <Sparkles className="size-3.5" />
                Tags ({tagCount})
              </TabsTrigger>
              <TabsTrigger value="features">
                <ListChecks className="size-3.5" />
                Features ({featureCount})
              </TabsTrigger>
              <TabsTrigger value="translations">
                <Globe className="size-3.5" />
                Terjemahan
              </TabsTrigger>
            </TabsList>

            <TabsContent value="content" className="mt-4">
              <ContentSection
                form={form}
                onChange={updateField}
                errors={fieldErrors}
              />
            </TabsContent>

            <TabsContent value="media" className="mt-4">
              <MediaSection images={form.images} onChange={setImages} />
            </TabsContent>

            <TabsContent value="tags" className="mt-4">
              <TagsSection tags={form.tags} onChange={setTags} suggestions={tagSuggestions} />
            </TabsContent>

            <TabsContent value="features" className="mt-4">
              <FeaturesSection
                features={form.features}
                onChange={setFeatures}
                categories={featureCategories}
              />
            </TabsContent>

            <TabsContent value="translations" className="mt-4">
              <TranslationsSection
                translations={form.translations}
                onChange={(locale, patch) =>
                  updateField({
                    translations: {
                      ...form.translations,
                      [locale]: { ...form.translations[locale], ...patch },
                    },
                  })
                }
              />
            </TabsContent>
          </Tabs>
        </div>

        {/* Sticky sidebar */}
        <div className="lg:col-span-4">
          <div className="sticky top-20 space-y-4">
            <SettingsSection form={form} onChange={updateField} />
          </div>
        </div>
      </div>
    </form>
  );
}
