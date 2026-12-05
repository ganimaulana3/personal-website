"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getCurrentUser } from "@/lib/auth/dal";
import { prisma } from "@/lib/prisma";
import { locales, type Locale } from "@/lib/i18n";
import type { ProfileFormPayload, SaveProfileResult } from "./types";

function toNullable(value: string | null | undefined): string | null {
  const trimmed = (value ?? "").trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function saveProfileAction(
  payload: ProfileFormPayload
): Promise<SaveProfileResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Sesi Anda telah berakhir. Silakan login kembali." };
  }

  const email = payload.email.trim();
  if (!email) {
    return { ok: false, error: "Email wajib diisi." };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { ok: false, error: "Format email tidak valid." };
  }

  // Validate social links that have been added
  for (let i = 0; i < payload.socials.length; i++) {
    const social = payload.socials[i];
    if (!social.platform.trim()) {
      return { ok: false, error: `Platform pada tautan sosial #${i + 1} wajib dipilih.` };
    }
    if (!social.url.trim()) {
      return { ok: false, error: `URL pada tautan sosial #${i + 1} (${social.platform}) wajib diisi.` };
    }
  }

  const cleanedSkills = Array.from(
    new Set(
      payload.highlightedSkills
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
    )
  );

  try {
    const saved = await prisma.$transaction(async (tx) => {
      // 1. Upsert / update Profile
      const existingProfile = payload.id
        ? await tx.profile.findUnique({ where: { id: payload.id } })
        : await tx.profile.findFirst();

      const profileData = {
        email,
        location: toNullable(payload.location),
        responseTime: toNullable(payload.responseTime),
        avatarUrl: toNullable(payload.avatarUrl),
        resumeUrl: toNullable(payload.resumeUrl),
        isAvailable: Boolean(payload.isAvailable),
        highlightedSkills: cleanedSkills,
      };

      const profile = existingProfile
        ? await tx.profile.update({
            where: { id: existingProfile.id },
            data: profileData,
          })
        : await tx.profile.create({
            data: profileData,
          });

      // 2. Upsert ProfileTranslation for each locale (id, en, jp)
      for (const locale of locales) {
        const t = payload.translations[locale];
        const translationData = {
          metaTitle: toNullable(t?.metaTitle),
          metaDescription: toNullable(t?.metaDescription),
          greeting: toNullable(t?.greeting),
          firstName: toNullable(t?.firstName),
          lastName: toNullable(t?.lastName),
          nameSuffix: toNullable(t?.nameSuffix),
          tagline: toNullable(t?.tagline),
          description: toNullable(t?.description),
          availableText: toNullable(t?.availableText),
          aboutText: toNullable(t?.aboutText),
          educationText: toNullable(t?.educationText),
          educationTextShort: toNullable(t?.educationTextShort),
        };

        await tx.profileTranslation.upsert({
          where: {
            profileId_locale: {
              profileId: profile.id,
              locale,
            },
          },
          create: {
            profileId: profile.id,
            locale,
            ...translationData,
          },
          update: translationData,
        });
      }

      // 3. Sync SocialLink items
      const keptIds = payload.socials
        .map((s) => s.id)
        .filter((id): id is string => Boolean(id));

      await tx.socialLink.deleteMany({
        where: {
          profileId: profile.id,
          ...(keptIds.length > 0 ? { id: { notIn: keptIds } } : {}),
        },
      });

      for (let index = 0; index < payload.socials.length; index++) {
        const item = payload.socials[index];
        const socialData = {
          platform: item.platform.trim(),
          url: item.url.trim(),
          iconKey: toNullable(item.iconKey) ?? item.platform.trim(),
          sortOrder: index,
          isActive: Boolean(item.isActive),
        };

        if (item.id) {
          await tx.socialLink.update({
            where: { id: item.id },
            data: socialData,
          });
        } else {
          await tx.socialLink.create({
            data: {
              profileId: profile.id,
              ...socialData,
            },
          });
        }
      }

      return tx.profile.findUniqueOrThrow({
        where: { id: profile.id },
        include: {
          translations: true,
          socials: { orderBy: { sortOrder: "asc" } },
        },
      });
    }, { timeout: 15000, maxWait: 10000 });

    updateTag("profile");
    revalidatePath("/admin/profile");
    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/contact");

    const translationsMap = {} as Record<Locale, ProfileFormPayload["translations"][Locale]>;
    for (const locale of locales) {
      const found = saved.translations.find((t) => t.locale === locale);
      translationsMap[locale] = {
        locale,
        metaTitle: found?.metaTitle ?? "",
        metaDescription: found?.metaDescription ?? "",
        greeting: found?.greeting ?? "",
        firstName: found?.firstName ?? "",
        lastName: found?.lastName ?? "",
        nameSuffix: found?.nameSuffix ?? "",
        tagline: found?.tagline ?? "",
        description: found?.description ?? "",
        availableText: found?.availableText ?? "",
        aboutText: found?.aboutText ?? "",
        educationText: found?.educationText ?? "",
        educationTextShort: found?.educationTextShort ?? "",
      };
    }

    return {
      ok: true,
      message: "Perubahan profil berhasil disimpan.",
      profile: {
        id: saved.id,
        email: saved.email,
        location: saved.location ?? "",
        responseTime: saved.responseTime ?? "",
        avatarUrl: saved.avatarUrl ?? "",
        resumeUrl: saved.resumeUrl ?? "",
        isAvailable: saved.isAvailable,
        highlightedSkills: saved.highlightedSkills,
        translations: translationsMap,
        socials: saved.socials.map((s) => ({
          id: s.id,
          clientKey: s.id,
          platform: s.platform,
          url: s.url,
          iconKey: s.iconKey ?? s.platform,
          sortOrder: s.sortOrder,
          isActive: s.isActive,
        })),
      },
    };
  } catch (error) {
    console.error("saveProfileAction error:", error);
    return {
      ok: false,
      error: "Terjadi kesalahan saat menyimpan data profil.",
    };
  }
}
