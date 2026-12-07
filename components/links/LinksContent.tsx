"use client";

import Image from "next/image";
import type { ComponentType, SVGProps } from "react";
import { ArrowUpRight, Globe, UserRound } from "lucide-react";
import { Github, Instagram, Linkedin, Tiktok, Youtube, Discord } from "@/components/ShadcnIcons";
import { BlurFade } from "@/components/magicui/blur-fade";
import { useI18n } from "@/components/global/I18nProvider";
import type { getProfile } from "@/lib/profile";

type SizedIconComponent = ComponentType<
    SVGProps<SVGSVGElement> & { size?: number | string }
>;

type ProfileData = Awaited<ReturnType<typeof getProfile>>;

const socialIcons: Record<string, SizedIconComponent> = {
    github: Github,
    linkedin: Linkedin,
    instagram: Instagram,
    tiktok: Tiktok,
    youtube: Youtube,
    discord: Discord,
};

export default function LinksContent({ profile }: { profile: ProfileData }) {
    const { locale } = useI18n();

    const translation =
        profile?.translations?.find((t) => t.locale === locale) ??
        profile?.translations?.find((t) => t.locale === "id") ??
        profile?.translations?.[0];

    const name =
        `${translation?.firstName ?? ""} ${translation?.lastName ?? ""}`.trim() ||
        "Gani Maulana";
    const tagline = translation?.tagline;
    const description = translation?.description;

    const socials = (profile?.socials ?? []).map((s) => ({
        label: s.platform,
        href: s.url,
        icon: socialIcons[(s.iconKey ?? s.platform).toLowerCase()] ?? Globe,
    }));

    return (
        <div className="mx-auto flex w-full max-w-sm flex-col items-center gap-8 pb-6 pt-4">
            {/* ===== HEADER ===== */}
            <BlurFade delay={0} className="flex flex-col items-center gap-4 text-center">
                <div className="relative h-28 w-28">
                    <div className="absolute inset-0 rounded-full bg-brand/30 blur-2xl" />
                    <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-brand/60 shadow-[0_0_30px_rgba(124,93,250,0.3)] dark:border-brand-soft/50">
                        {profile?.avatarUrl ? (
                            <Image
                                src={profile.avatarUrl}
                                alt={name}
                                fill
                                className="object-cover"
                                sizes="112px"
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center bg-slate-100 text-slate-400 dark:bg-surface-2 dark:text-mist">
                                <UserRound className="h-10 w-10" />
                            </div>
                        )}
                    </div>
                </div>
                <div className="space-y-1.5">
                    <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                        {name}
                    </h1>
                </div>
            </BlurFade>

            {/* ===== SOCIAL LINKS ===== */}
            <nav className="flex w-full flex-col gap-3">
                {socials.map(({ label, href, icon: Icon }, i) => (
                    <BlurFade key={label} delay={0.06 * (i + 1)}>
                        <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand hover:text-brand hover:shadow-md dark:border-line dark:bg-ink-900 dark:text-mist dark:hover:border-brand dark:hover:text-brand-soft"
                        >
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand transition-colors group-hover:bg-brand group-hover:text-white dark:bg-brand-soft/15 dark:text-brand-soft dark:group-hover:bg-brand dark:group-hover:text-white">
                                <Icon size={18} />
                            </span>
                            <span className="flex-1 text-left capitalize">
                                {label}
                            </span>
                            <ArrowUpRight className="h-4 w-4 text-slate-400 transition-colors group-hover:text-brand dark:group-hover:text-brand-soft" />
                        </a>
                    </BlurFade>
                ))}
            </nav>
        </div>
    );
}
