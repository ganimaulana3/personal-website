"use client";

import { Globe } from "lucide-react";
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
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { locales, type Locale } from "@/lib/i18n";
import type { ProfileTranslationInput } from "@/app/admin/(dashboard)/profile/types";

const LOCALE_META: Record<Locale, { code: string; label: string }> = {
  id: { code: "ID", label: "Indonesia" },
  en: { code: "EN", label: "English" },
  jp: { code: "JP", label: "日本語" },
};

interface TranslationsSectionProps {
  translations: Record<Locale, ProfileTranslationInput>;
  onChange: (
    locale: Locale,
    field: keyof Omit<ProfileTranslationInput, "locale">,
    value: string
  ) => void;
}

function isTranslationFilled(t: ProfileTranslationInput): boolean {
  return Boolean(
    t.firstName.trim() ||
      t.lastName.trim() ||
      t.tagline.trim() ||
      t.description.trim() ||
      t.aboutText.trim()
  );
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
          <CardTitle>Konten Multi-Bahasa</CardTitle>
        </div>
        <CardDescription>
          Kelola teks profil dan metadata SEO untuk setiap bahasa dalam satu form.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <Tabs defaultValue="id">
          <TabsList className="w-full justify-start sm:w-fit">
            {locales.map((locale) => {
              const meta = LOCALE_META[locale];
              const filled = isTranslationFilled(translations[locale]);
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

          {locales.map((locale) => {
            const t = translations[locale];
            const prefix = `translation-${locale}`;

            return (
              <TabsContent key={locale} value={locale} className="pt-2">
                <FieldGroup>
                  {/* Greeting & Name */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Field>
                      <FieldLabel htmlFor={`${prefix}-greeting`}>
                        Greeting
                      </FieldLabel>
                      <Input
                        id={`${prefix}-greeting`}
                        value={t.greeting}
                        onChange={(e) =>
                          onChange(locale, "greeting", e.target.value)
                        }
                        placeholder="Hi, I'm"
                      />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor={`${prefix}-firstName`}>
                        First Name
                      </FieldLabel>
                      <Input
                        id={`${prefix}-firstName`}
                        value={t.firstName}
                        onChange={(e) =>
                          onChange(locale, "firstName", e.target.value)
                        }
                        placeholder="Gani"
                      />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor={`${prefix}-lastName`}>
                        Last Name
                      </FieldLabel>
                      <Input
                        id={`${prefix}-lastName`}
                        value={t.lastName}
                        onChange={(e) =>
                          onChange(locale, "lastName", e.target.value)
                        }
                        placeholder="Maulana"
                      />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor={`${prefix}-nameSuffix`}>
                        Name Suffix
                      </FieldLabel>
                      <Input
                        id={`${prefix}-nameSuffix`}
                        value={t.nameSuffix}
                        onChange={(e) =>
                          onChange(locale, "nameSuffix", e.target.value)
                        }
                        placeholder="(Opsional)"
                      />
                    </Field>
                  </div>

                  {/* Tagline & Available Text */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor={`${prefix}-tagline`}>
                        Tagline
                      </FieldLabel>
                      <Input
                        id={`${prefix}-tagline`}
                        value={t.tagline}
                        onChange={(e) =>
                          onChange(locale, "tagline", e.target.value)
                        }
                        placeholder="Web & Mobile Developer"
                      />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor={`${prefix}-availableText`}>
                        Available Badge Text
                      </FieldLabel>
                      <Input
                        id={`${prefix}-availableText`}
                        value={t.availableText}
                        onChange={(e) =>
                          onChange(locale, "availableText", e.target.value)
                        }
                        placeholder="Available for new projects"
                      />
                    </Field>
                  </div>

                  {/* Hero Description */}
                  <Field>
                    <FieldLabel htmlFor={`${prefix}-description`}>
                      Hero Description
                    </FieldLabel>
                    <Textarea
                      id={`${prefix}-description`}
                      rows={3}
                      value={t.description}
                      onChange={(e) =>
                        onChange(locale, "description", e.target.value)
                      }
                      placeholder="Deskripsi singkat di bagian hero halaman utama..."
                    />
                  </Field>

                  {/* About Text */}
                  <Field>
                    <FieldLabel htmlFor={`${prefix}-aboutText`}>
                      About Text
                    </FieldLabel>
                    <Textarea
                      id={`${prefix}-aboutText`}
                      rows={4}
                      value={t.aboutText}
                      onChange={(e) =>
                        onChange(locale, "aboutText", e.target.value)
                      }
                      placeholder="Teks pengenalan diri untuk kartu Home dan halaman About..."
                    />
                  </Field>

                  {/* Education Stat */}
                  <Field>
                    <FieldLabel htmlFor={`${prefix}-educationText`}>
                      Education Stat Text
                    </FieldLabel>
                    <Input
                      id={`${prefix}-educationText`}
                      value={t.educationText}
                      onChange={(e) =>
                        onChange(locale, "educationText", e.target.value)
                      }
                      placeholder="D3 Teknik Informatika"
                    />
                    <FieldDescription className="text-xs">
                      Teks untuk stat &quot;Education&quot; di hero home. Kosongkan untuk
                      memakai judul education terbaru dari timeline.
                    </FieldDescription>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor={`${prefix}-educationTextShort`}>
                      Education Stat Text (Mobile)
                    </FieldLabel>
                    <Input
                      id={`${prefix}-educationTextShort`}
                      value={t.educationTextShort}
                      onChange={(e) =>
                        onChange(locale, "educationTextShort", e.target.value)
                      }
                      placeholder="A.S - CS"
                    />
                    <FieldDescription className="text-xs">
                      Versi singkat untuk kartu stat di mobile. Kosongkan untuk
                      memakai teks desktop.
                    </FieldDescription>
                  </Field>

                  <Separator />

                  {/* SEO Section */}
                  <div className="space-y-4">
                    <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                      SEO Metadata ({LOCALE_META[locale].code})
                    </p>

                    <Field>
                      <FieldLabel htmlFor={`${prefix}-metaTitle`}>
                        Meta Title
                      </FieldLabel>
                      <Input
                        id={`${prefix}-metaTitle`}
                        value={t.metaTitle}
                        onChange={(e) =>
                          onChange(locale, "metaTitle", e.target.value)
                        }
                        placeholder="Gani Maulana — Web & Mobile Developer"
                      />
                    </Field>

                    <Field>
                      <div className="flex items-center justify-between">
                        <FieldLabel htmlFor={`${prefix}-metaDescription`}>
                          Meta Description
                        </FieldLabel>
                        <span className="text-xs text-muted-foreground">
                          {t.metaDescription.length} / 160
                        </span>
                      </div>
                      <Textarea
                        id={`${prefix}-metaDescription`}
                        rows={2}
                        value={t.metaDescription}
                        onChange={(e) =>
                          onChange(locale, "metaDescription", e.target.value)
                        }
                        placeholder="Ringkasan profil untuk mesin pencari..."
                      />
                      <FieldDescription className="text-xs">
                        Disarankan maksimal 150–160 karakter agar tampil optimal di hasil pencarian.
                      </FieldDescription>
                    </Field>
                  </div>
                </FieldGroup>
              </TabsContent>
            );
          })}
        </Tabs>
      </CardContent>
    </Card>
  );
}
