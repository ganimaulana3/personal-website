"use client";

import Image from "next/image";
import { ArrowUpRight, Globe, UserRound } from "lucide-react";
import { linkIcons } from "@/components/links/linkIcons";
import { BlurFade } from "@/components/magicui/blur-fade";
import { useI18n } from "@/components/global/I18nProvider";
import type { Locale } from "@/lib/i18n";
import { resolveLinkText, type LinkItemData } from "@/lib/links";
import type { getProfile } from "@/lib/profile";

type ProfileData = Awaited<ReturnType<typeof getProfile>>;

function resolveLinkItem(item: LinkItemData, locale: Locale) {
    const { title, description } = resolveLinkText(item, locale);

    return {
        title,
        description,
        url: item.url,
        icon: linkIcons[(item.iconKey ?? "").toLowerCase()] ?? Globe,
    };
}

export default function LinksContent({
    profile,
    linkItems,
}: {
    profile: ProfileData;
    linkItems: LinkItemData[];
}) {
    const { locale } = useI18n();

    const translation =
        profile?.translations?.find((t) => t.locale === locale) ??
        profile?.translations?.find((t) => t.locale === "id") ??
        profile?.translations?.[0];

    const name =
        `${translation?.firstName ?? ""} ${translation?.lastName ?? ""}`.trim() ||
        "Gani Maulana";

    // LinkItem dari tabel LinkItem adalah sumber utama. Kalau masih kosong,
    // fallback ke SocialLink profile supaya halaman tidak benar-benar kosong.
    const links =
        linkItems.length > 0
            ? linkItems.map((item) => resolveLinkItem(item, locale))
            : (profile?.socials ?? []).map((s) => ({
                  title: s.platform,
                  description: null,
                  url: s.url,
                  icon: linkIcons[(s.iconKey ?? s.platform).toLowerCase()] ?? Globe,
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
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                    {name}
                </h1>
            </BlurFade>

            {/* ===== LINK LIST ===== */}
            {links.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-slate-300 px-5 py-4 text-center text-xs text-slate-400 dark:border-line dark:text-mist">
                    Belum ada tautan.
                </p>
            ) : (
            <nav className="flex w-full flex-col gap-3">
                {links.map(({ title, description, url, icon: Icon }, i) => (
                    <BlurFade key={`${url}-${i}`} delay={0.06 * (i + 1)}>
                        <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand hover:text-brand hover:shadow-md dark:border-line dark:bg-ink-900 dark:text-mist dark:hover:border-brand dark:hover:text-brand-soft"
                        >
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand transition-colors group-hover:bg-brand group-hover:text-white dark:bg-brand-soft/15 dark:text-brand-soft dark:group-hover:bg-brand dark:group-hover:text-white">
                                <Icon size={18} />
                            </span>
                            <span className="min-w-0 flex-1 text-left">
                                <span className="block truncate capitalize">
                                    {title}
                                </span>
                                {description && (
                                    <span className="block truncate text-[11px] font-normal text-slate-400 dark:text-mist">
                                        {description}
                                    </span>
                                )}
                            </span>
                            <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-brand dark:group-hover:text-brand-soft" />
                        </a>
                    </BlurFade>
                ))}
            </nav>
            )}
        </div>
    );
}
