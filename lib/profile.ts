import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { locales, type Locale } from "@/lib/i18n";

export async function getProfile(locale: Locale) {
    "use cache";
    cacheLife("days");
    cacheTag("profile");

    const profile = await prisma.profile.findFirst({
        include: {
            translations: true,
            socials: {
                where: { isActive: true },
                orderBy: { sortOrder: "asc" },
            },
        },
    });

    if (!profile) return null;

    const translation = profile.translations.find((t) => t.locale === locale)
        ?? profile.translations.find((t) => t.locale === "id")
        ?? profile.translations[0];

    // lib/profile.ts
    return {
        email: profile.email,
        location: profile.location,
        responseTime: profile.responseTime,
        avatarUrl: profile.avatarUrl,
        resumeUrl: profile.resumeUrl ?? "/resume.pdf",
        isAvailable: profile.isAvailable,
        highlightedSkills: profile.highlightedSkills,
        translations: profile.translations,   // ← semua locale, bukan satu
        socials: profile.socials.map((s) => ({
            platform: s.platform,
            url: s.url,
            iconKey: s.iconKey,
        })),
    };
}