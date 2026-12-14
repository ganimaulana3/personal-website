"use client";

import { Globe } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { type Locale } from "@/lib/i18n";
import {
  PROJECT_TRANSLATION_LOCALES,
  type ProjectTranslationInput,
  type ProjectTranslationsMap,
} from "@/app/admin/(dashboard)/projects/types";

const LOCALE_META: Record<Locale, { code: string; label: string }> = {
  id: { code: "ID", label: "Indonesia" },
  en: { code: "EN", label: "English" },
  jp: { code: "JP", label: "日本語" },
};

interface TranslationsSectionProps {
  translations: ProjectTranslationsMap;
  onChange: (
    locale: (typeof PROJECT_TRANSLATION_LOCALES)[number],
    patch: Partial<Omit<ProjectTranslationInput, "locale">>
  ) => void;
}

export function TranslationsSection({
  translations,
  onChange,
}: TranslationsSectionProps) {
  return (
    <Card>
      <CardHeader className="border-b">
        <div className="flex items-center gap-2">
          <Globe className="size-4 text-muted-foreground" />
          <CardTitle>Terjemahan</CardTitle>
        </div>
        <CardDescription>
          Judul, deskripsi, peran, dan tanggal untuk English & Jepang. Konten
          utama sudah menjadi versi Indonesia — kosongkan field untuk fallback.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <Tabs defaultValue="en">
          <TabsList className="w-full justify-start sm:w-fit">
            {PROJECT_TRANSLATION_LOCALES.map((locale) => {
              const meta = LOCALE_META[locale];
              const t = translations[locale];
              const filled = Boolean(
                t.title.trim() ||
                  t.description.trim() ||
                  t.role.trim() ||
                  t.startDate.trim()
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
                    title={filled ? "Terisi" : "Belum terisi"}
                  />
                </TabsTrigger>
              );
            })}
          </TabsList>

          {PROJECT_TRANSLATION_LOCALES.map((locale) => {
            const t = translations[locale];
            const prefix = `project-translation-${locale}`;

            return (
              <TabsContent key={locale} value={locale} className="pt-2">
                <div className="grid grid-cols-1 gap-4">
                  <Field>
                    <FieldLabel htmlFor={`${prefix}-title`}>Title</FieldLabel>
                    <Input
                      id={`${prefix}-title`}
                      value={t.title}
                      onChange={(e) => onChange(locale, { title: e.target.value })}
                      placeholder="Terjemahan judul (opsional)"
                    />
                  </Field>

                  <Field>
                    <FieldLabel htmlFor={`${prefix}-description`}>
                      Description
                    </FieldLabel>
                    <Textarea
                      id={`${prefix}-description`}
                      value={t.description}
                      onChange={(e) =>
                        onChange(locale, { description: e.target.value })
                      }
                      placeholder="Terjemahan deskripsi (opsional)"
                      rows={3}
                    />
                  </Field>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor={`${prefix}-role`}>Role</FieldLabel>
                      <Input
                        id={`${prefix}-role`}
                        value={t.role}
                        onChange={(e) => onChange(locale, { role: e.target.value })}
                        placeholder="Terjemahan peran (opsional)"
                      />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor={`${prefix}-startDate`}>
                        Start Date
                      </FieldLabel>
                      <Input
                        id={`${prefix}-startDate`}
                        value={t.startDate}
                        onChange={(e) =>
                          onChange(locale, { startDate: e.target.value })
                        }
                        placeholder="2024 – 2025"
                      />
                    </Field>
                  </div>
                </div>
              </TabsContent>
            );
          })}
        </Tabs>
      </CardContent>
    </Card>
  );
}
