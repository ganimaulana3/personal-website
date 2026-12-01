"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { saveProfileAction } from "@/app/admin/(dashboard)/profile/actions";
import type {
  ProfileFormPayload,
  ProfileTranslationInput,
  SocialLinkInput,
} from "@/app/admin/(dashboard)/profile/types";
import type { Locale } from "@/lib/i18n";
import { MainInfoSection } from "./MainInfoSection";
import { TranslationsSection } from "./TranslationsSection";
import { SocialLinksSection } from "./SocialLinksSection";

interface ProfileFormProps {
  initialData: ProfileFormPayload;
}

export function ProfileForm({ initialData }: ProfileFormProps) {
  const [form, setForm] = React.useState<ProfileFormPayload>(initialData);
  const [isPending, startTransition] = React.useTransition();
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  function updateField<K extends keyof ProfileFormPayload>(
    field: K,
    value: ProfileFormPayload[K]
  ) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function updateTranslation(
    locale: Locale,
    field: keyof Omit<ProfileTranslationInput, "locale">,
    value: string
  ) {
    setForm((prev) => ({
      ...prev,
      translations: {
        ...prev.translations,
        [locale]: {
          ...prev.translations[locale],
          [field]: value,
        },
      },
    }));
  }

  function updateSocials(socials: SocialLinkInput[]) {
    setForm((prev) => ({ ...prev, socials }));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      const result = await saveProfileAction(form);
      if (result.ok) {
        setForm(result.profile);
        setFeedback({ type: "success", message: result.message });
      } else {
        setFeedback({ type: "error", message: result.error });
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-7xl space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
          <p className="text-sm text-muted-foreground">
            Kelola informasi utama, terjemahan multi-bahasa (ID / EN / JP), dan tautan sosial.
          </p>
        </div>

        <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Menyimpan...
            </>
          ) : (
            <>
              <Save className="size-4" />
              Save Changes
            </>
          )}
        </Button>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-sm ${
            feedback.type === "success"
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

      {/* Main Grid: Profile (Left) + ProfileTranslation Tabs (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <MainInfoSection data={form} onChange={updateField} />
        </div>
        <div className="lg:col-span-7">
          <TranslationsSection
            translations={form.translations}
            onChange={updateTranslation}
          />
        </div>
      </div>

      {/* Repeater: SocialLink */}
      <SocialLinksSection socials={form.socials} onChange={updateSocials} />

      {/* Bottom Save Bar */}
      {/* <div className="flex justify-end border-t pt-4">
        <Button type="submit" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Menyimpan...
            </>
          ) : (
            <>
              <Save className="size-4" />
              Save Changes
            </>
          )}
        </Button>
      </div> */}
    </form>
  );
}
