"use client";

import * as React from "react";
import { Monitor, Smartphone, Package, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { slugify } from "./slugify";
import type {
  ProjectCategory,
  ProjectFormPayload,
} from "@/app/admin/(dashboard)/projects/types";

interface ContentSectionProps {
  form: ProjectFormPayload;
  onChange: (patch: Partial<ProjectFormPayload>) => void;
  errors?: Partial<Record<"title" | "slug" | "description" | "category", string>>;
}

const CATEGORIES: { value: ProjectCategory; label: string; icon: React.ReactNode }[] = [
  { value: "web", label: "Web", icon: <Monitor className="size-4" /> },
  { value: "mobile", label: "Mobile", icon: <Smartphone className="size-4" /> },
  { value: "others", label: "Others", icon: <Package className="size-4" /> },
];

export function ContentSection({ form, onChange, errors }: ContentSectionProps) {
  const slugEdited = React.useRef(false);

  function handleTitleChange(value: string) {
    const patch: Partial<ProjectFormPayload> = { title: value };
    if (!slugEdited.current) {
      patch.slug = slugify(value);
    }
    onChange(patch);
  }

  function handleSlugChange(value: string) {
    slugEdited.current = true;
    onChange({ slug: value.toLowerCase() });
  }

  const videoEnabled = form.videoUrl.trim().length > 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <Field>
            <FieldLabel htmlFor="project-title">Title *</FieldLabel>
            <Input
              id="project-title"
              value={form.title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g. E-Commerce Mobile App"
              aria-invalid={Boolean(errors?.title)}
            />
            <FieldError>{errors?.title}</FieldError>
          </Field>

          <Field>
            <div className="flex items-center justify-between">
              <FieldLabel htmlFor="project-slug">Slug *</FieldLabel>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => {
                  slugEdited.current = false;
                  onChange({ slug: slugify(form.title) });
                }}
              >
                <RefreshCw className="size-3" />
                Regenerate
              </Button>
            </div>
            <Input
              id="project-slug"
              value={form.slug}
              onChange={(e) => handleSlugChange(e.target.value)}
              placeholder="e-commerce-mobile-app"
              className="font-mono text-sm"
              aria-invalid={Boolean(errors?.slug)}
            />
            <p className="text-xs text-muted-foreground">
              /projects/{form.slug || "…"}
            </p>
            <FieldError>{errors?.slug}</FieldError>
          </Field>

          <Field>
            <FieldLabel>Category *</FieldLabel>
            <div
              role="radiogroup"
              aria-label="Project category"
              className="grid grid-cols-3 gap-3"
            >
              {CATEGORIES.map((cat) => {
                const selected = form.category === cat.value;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onChange({ category: cat.value })}
                    className={`flex flex-col items-center gap-1.5 rounded-lg border px-3 py-3 text-sm font-medium transition-colors ${
                      selected
                        ? "border-primary bg-primary/5 text-foreground ring-1 ring-primary"
                        : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                    }`}
                  >
                    {cat.icon}
                    {cat.label}
                  </button>
                );
              })}
            </div>
            <FieldError>{errors?.category}</FieldError>
          </Field>

          <Field>
            <FieldLabel htmlFor="project-description">Description *</FieldLabel>
            <Textarea
              id="project-description"
              value={form.description}
              onChange={(e) => onChange({ description: e.target.value })}
              placeholder="Tell visitors what this project is about..."
              rows={4}
              aria-invalid={Boolean(errors?.description)}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{form.description.length}/1000</span>
            </div>
            <FieldError>{errors?.description}</FieldError>
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Video & Links</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field className="sm:col-span-2">
            <FieldLabel htmlFor="project-video-url">Video URL</FieldLabel>
            <Input
              id="project-video-url"
              type="url"
              value={form.videoUrl}
              onChange={(e) => onChange({ videoUrl: e.target.value })}
              placeholder="https://youtube.com/watch?v=..."
            />
            <p className="text-xs text-muted-foreground">
              YouTube, Vimeo, atau direct video link.
            </p>
          </Field>

          <Field>
            <FieldLabel htmlFor="project-video-duration">Video Duration</FieldLabel>
            <Input
              id="project-video-duration"
              value={form.videoDuration}
              onChange={(e) => onChange({ videoDuration: e.target.value })}
              placeholder="12:45"
              disabled={!videoEnabled}
            />
            {!videoEnabled && (
              <p className="text-xs text-muted-foreground">
                Aktif setelah Video URL diisi.
              </p>
            )}
          </Field>

          <Field>
            <FieldLabel htmlFor="project-link">Live Demo Link</FieldLabel>
            <Input
              id="project-link"
              type="url"
              value={form.link}
              onChange={(e) => onChange({ link: e.target.value })}
              placeholder="https://demo.example.com"
            />
          </Field>
        </CardContent>
      </Card>
    </div>
  );
}
