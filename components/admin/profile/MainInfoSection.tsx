"use client";

import * as React from "react";
import {
  Camera,
  Clock,
  ExternalLink,
  FileText,
  Link2,
  Loader2,
  Mail,
  MapPin,
  Plus,
  Trash2,
  Upload,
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
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { ProfileFormPayload } from "@/app/admin/(dashboard)/profile/types";

interface MainInfoSectionProps {
  data: ProfileFormPayload;
  onChange: <K extends keyof ProfileFormPayload>(
    field: K,
    value: ProfileFormPayload[K]
  ) => void;
}

export function MainInfoSection({ data, onChange }: MainInfoSectionProps) {
  const avatarInputRef = React.useRef<HTMLInputElement>(null);
  const resumeInputRef = React.useRef<HTMLInputElement>(null);

  const [avatarUploading, setAvatarUploading] = React.useState(false);
  const [resumeUploading, setResumeUploading] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const [resumeMode, setResumeMode] = React.useState<"upload" | "link">(
    data.resumeUrl && !data.resumeUrl.startsWith("/uploads/") ? "link" : "upload"
  );
  const [skillInput, setSkillInput] = React.useState("");

  async function handleFileUpload(file: File, kind: "avatar" | "resume") {
    setUploadError(null);
    if (kind === "avatar") setAvatarUploading(true);
    else setResumeUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", kind);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const json = (await res.json()) as {
        url?: string;
        error?: string;
        details?: string;
      };
      if (!res.ok || !json.url) {
        const detail = json.details ? ` (${json.details})` : "";
        setUploadError(`${json.error ?? "Gagal mengunggah file"}${detail}`);
        return;
      }

      if (kind === "avatar") {
        onChange("avatarUrl", json.url);
      } else {
        onChange("resumeUrl", json.url);
      }
    } catch {
      setUploadError("Terjadi kesalahan jaringan saat mengunggah file.");
    } finally {
      if (kind === "avatar") setAvatarUploading(false);
      else setResumeUploading(false);
    }
  }

  function addSkill(raw: string) {
    const trimmed = raw.trim().replace(/,+$/, "");
    if (!trimmed) return;
    if (
      data.highlightedSkills.some(
        (s) => s.toLowerCase() === trimmed.toLowerCase()
      )
    ) {
      setSkillInput("");
      return;
    }
    onChange("highlightedSkills", [...data.highlightedSkills, trimmed]);
    setSkillInput("");
  }

  function removeSkill(index: number) {
    onChange(
      "highlightedSkills",
      data.highlightedSkills.filter((_, i) => i !== index)
    );
  }

  function handleSkillKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addSkill(skillInput);
    } else if (
      e.key === "Backspace" &&
      skillInput === "" &&
      data.highlightedSkills.length > 0
    ) {
      removeSkill(data.highlightedSkills.length - 1);
    }
  }

  return (
    <Card className="h-fit">
      <CardHeader className="border-b">
        <CardTitle>Informasi Utama</CardTitle>
        <CardDescription>
          Pengaturan global profil yang tidak bergantung pada bahasa.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <FieldGroup>
          {uploadError && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {uploadError}
            </div>
          )}

          {/* Avatar Upload */}
          <Field>
            <FieldLabel>Foto Profil (Avatar)</FieldLabel>
            <div className="flex items-center gap-4">
              <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-muted">
                {data.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={data.avatarUrl}
                    alt="Avatar preview"
                    className="size-full object-cover"
                  />
                ) : (
                  <Camera className="size-6 text-muted-foreground" />
                )}
                {avatarUploading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-background/75">
                    <Loader2 className="size-5 animate-spin text-primary" />
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col gap-2">
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleFileUpload(file, "avatar");
                    e.target.value = "";
                  }}
                />
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={avatarUploading}
                    onClick={() => avatarInputRef.current?.click()}
                  >
                    <Upload className="size-3.5" />
                    {data.avatarUrl ? "Ganti Foto" : "Upload Foto"}
                  </Button>
                  {data.avatarUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => onChange("avatarUrl", "")}
                    >
                      <Trash2 className="size-3.5" />
                      Hapus
                    </Button>
                  )}
                </div>
                <Input
                  value={data.avatarUrl}
                  onChange={(e) => onChange("avatarUrl", e.target.value)}
                  placeholder="Atau tempel URL gambar (/images/... atau https://...)"
                  className="text-xs"
                />
              </div>
            </div>
          </Field>

          {/* Status Ketersediaan (Toggle Switch) */}
          <Field>
            <div className="flex items-center justify-between gap-4 rounded-lg border bg-muted/30 px-3.5 py-2.5">
              <div className="space-y-0.5">
                <FieldLabel htmlFor="isAvailable" className="cursor-pointer">
                  Status Ketersediaan
                </FieldLabel>
                <FieldDescription className="text-xs">
                  {data.isAvailable
                    ? "Aktif — menampilkan badge tersedia untuk proyek baru."
                    : "Nonaktif — menyembunyikan atau menandai tidak tersedia."}
                </FieldDescription>
              </div>
              <Switch
                id="isAvailable"
                checked={data.isAvailable}
                onCheckedChange={(checked) => onChange("isAvailable", checked)}
              />
            </div>
          </Field>

          {/* Email */}
          <Field>
            <FieldLabel htmlFor="profile-email">
              Email <span className="text-destructive">*</span>
            </FieldLabel>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="profile-email"
                type="email"
                required
                value={data.email}
                onChange={(e) => onChange("email", e.target.value)}
                placeholder="hello@ganimaulana.dev"
                className="pl-8"
              />
            </div>
          </Field>

          {/* Location & Response Time */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="profile-location">Lokasi</FieldLabel>
              <div className="relative">
                <MapPin className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="profile-location"
                  value={data.location}
                  onChange={(e) => onChange("location", e.target.value)}
                  placeholder="Semarang, Indonesia"
                  className="pl-8"
                />
              </div>
            </Field>

            <Field>
              <FieldLabel htmlFor="profile-responseTime">Waktu Respon</FieldLabel>
              <div className="relative">
                <Clock className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="profile-responseTime"
                  value={data.responseTime}
                  onChange={(e) => onChange("responseTime", e.target.value)}
                  placeholder="Dalam 24 jam"
                  className="pl-8"
                />
              </div>
            </Field>
          </div>

          {/* Resume / CV (Upload PDF atau Link Eksternal) */}
          <Field>
            <div className="flex items-center justify-between gap-2">
              <FieldLabel>Resume / CV</FieldLabel>
              <div className="inline-flex rounded-md border bg-muted p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setResumeMode("upload")}
                  className={`rounded-sm px-2 py-0.5 font-medium transition-colors ${
                    resumeMode === "upload"
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Upload PDF
                </button>
                <button
                  type="button"
                  onClick={() => setResumeMode("link")}
                  className={`rounded-sm px-2 py-0.5 font-medium transition-colors ${
                    resumeMode === "link"
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Link Eksternal
                </button>
              </div>
            </div>

            {resumeMode === "upload" ? (
              <div className="flex flex-col gap-2">
                <input
                  ref={resumeInputRef}
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleFileUpload(file, "resume");
                    e.target.value = "";
                  }}
                />
                <div className="flex items-center gap-2 rounded-lg border border-dashed bg-muted/20 px-3 py-2.5">
                  <FileText className="size-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    {data.resumeUrl ? (
                      <a
                        href={data.resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex max-w-full items-center gap-1 truncate text-xs font-medium text-primary hover:underline"
                      >
                        <span className="truncate">{data.resumeUrl}</span>
                        <ExternalLink className="size-3 shrink-0" />
                      </a>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        Belum ada file PDF diunggah (maks. 10MB)
                      </span>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    disabled={resumeUploading}
                    onClick={() => resumeInputRef.current?.click()}
                  >
                    {resumeUploading ? (
                      <Loader2 className="size-3 animate-spin" />
                    ) : (
                      <Upload className="size-3" />
                    )}
                    {data.resumeUrl ? "Ganti" : "Pilih PDF"}
                  </Button>
                  {data.resumeUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => onChange("resumeUrl", "")}
                      title="Hapus resume"
                    >
                      <X className="size-3" />
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <div className="relative">
                <Link2 className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="url"
                  value={data.resumeUrl}
                  onChange={(e) => onChange("resumeUrl", e.target.value)}
                  placeholder="https://drive.google.com/file/d/..."
                  className="pl-8"
                />
              </div>
            )}
          </Field>

          {/* Highlighted Skills (Tag Input / Chips) */}
          <Field>
            <FieldLabel htmlFor="highlighted-skills-input">
              Highlighted Skills
            </FieldLabel>
            <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-lg border border-input bg-transparent p-2 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30">
              {data.highlightedSkills.map((skill, index) => (
                <span
                  key={`${skill}-${index}`}
                  className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(index)}
                    className="rounded-xs text-muted-foreground hover:text-foreground"
                    aria-label={`Hapus ${skill}`}
                  >
                    <X className="size-3" />
                  </button>
                </span>
              ))}
              <div className="flex min-w-32 flex-1 items-center gap-1">
                <input
                  id="highlighted-skills-input"
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={handleSkillKeyDown}
                  placeholder={
                    data.highlightedSkills.length === 0
                      ? "Ketik skill lalu tekan Enter (mis. Next.js, Laravel)..."
                      : "Tambah skill..."
                  }
                  className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
                {skillInput.trim() && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => addSkill(skillInput)}
                    title="Tambah skill"
                  >
                    <Plus className="size-3.5" />
                  </Button>
                )}
              </div>
            </div>
            <FieldDescription className="text-xs">
              Tekan <kbd className="rounded border px-1 py-0.5 text-[10px]">Enter</kbd> atau{" "}
              <kbd className="rounded border px-1 py-0.5 text-[10px]">,</kbd> untuk menambah chip skill.
            </FieldDescription>
          </Field>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}
