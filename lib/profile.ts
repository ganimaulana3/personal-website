import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function getProfile() {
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