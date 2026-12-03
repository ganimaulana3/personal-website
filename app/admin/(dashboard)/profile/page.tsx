import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { locales, type Locale } from "@/lib/i18n";
import { Skeleton } from "@/components/ui/skeleton";
import { ProfileForm } from "@/components/admin/profile/ProfileForm";
import type {
  ProfileFormPayload,
  ProfileTranslationInput,
} from "./types";

function buildEmptyTranslations(): Record<Locale, ProfileTranslationInput> {
  const map = {} as Record<Locale, ProfileTranslationInput>;
  for (const locale of locales) {
    map[locale] = {
      locale,
      metaTitle: "",
      metaDescription: "",
      greeting: "",
      firstName: "",
      lastName: "",
      nameSuffix: "",
      tagline: "",
      description: "",
      availableText: "",
      aboutText: "",
      educationText: "",
      educationTextShort: "",
    };
  }
  return map;
}

async function ProfileLoader() {
  await connection();

  const profile = await prisma.profile.findFirst({
    include: {
      translations: true,
      socials: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  const translations = buildEmptyTranslations();
  if (profile) {
    for (const locale of locales) {
      const found = profile.translations.find((t) => t.locale === locale);
      if (found) {
        translations[locale] = {
          locale,
          metaTitle: found.metaTitle ?? "",
          metaDescription: found.metaDescription ?? "",
          greeting: found.greeting ?? "",
          firstName: found.firstName ?? "",
          lastName: found.lastName ?? "",
          nameSuffix: found.nameSuffix ?? "",
          tagline: found.tagline ?? "",
          description: found.description ?? "",
          availableText: found.availableText ?? "",
          aboutText: found.aboutText ?? "",
          educationText: found.educationText ?? "",
          educationTextShort: found.educationTextShort ?? "",
        };
      }
    }
  }

  const initialData: ProfileFormPayload = {
    id: profile?.id,
    email: profile?.email ?? "",
    location: profile?.location ?? "",
    responseTime: profile?.responseTime ?? "",
    avatarUrl: profile?.avatarUrl ?? "",
    resumeUrl: profile?.resumeUrl ?? "",
    isAvailable: profile?.isAvailable ?? true,
    highlightedSkills: profile?.highlightedSkills ?? [],
    translations,
    socials:
      profile?.socials.map((s) => ({
        id: s.id,
        clientKey: s.id,
        platform: s.platform,
        url: s.url,
        iconKey: s.iconKey ?? s.platform,
        sortOrder: s.sortOrder,
        isActive: s.isActive,
      })) ?? [],
  };

  return <ProfileForm initialData={initialData} />;
}

function ProfileSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div className="space-y-2">
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-8 w-32" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Skeleton className="h-128 rounded-xl lg:col-span-5" />
        <Skeleton className="h-128 rounded-xl lg:col-span-7" />
      </div>
      <Skeleton className="h-56 rounded-xl" />
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <ProfileLoader />
    </Suspense>
  );
}
