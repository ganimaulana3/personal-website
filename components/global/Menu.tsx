"use client";

import Link from "next/link";
import type { ComponentType, SVGProps } from "react";
import {
    Clapperboard,
    Megaphone,
    ShoppingBag,
    Sparkles,
    ChartNoAxesCombined,
    Send,
    Scale,
    Route,
    Map,
    AudioWaveform,
    Orbit,
    Newspaper,
    FileStack,
    FileDown,
    FileText,
} from "lucide-react";
import { NavAbout, NavHome, NavProjects, NavSkills } from "@/components/icons/NavIcons";
import { BlurFade } from "@/components/magicui/blur-fade";
import { useI18n } from "./I18nProvider";

type MenuEntry = {
    href: string;
    icon: ComponentType<SVGProps<SVGSVGElement>>;
    label: string;
    soon?: boolean;
    onClick?: () => void;
};

const cardBase =
    "relative flex flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-5 transition-colors dark:border-line dark:bg-ink-900";

export default function Menu() {
    const { dict } = useI18n();
    const m = dict.menu;

    const categories: { title: string; items: MenuEntry[] }[] = [
        {
            title: m.categories.webDev,
            items: [
                { href: "/", icon: NavHome, label: m.items.home.label },
                { href: "/about", icon: NavAbout, label: m.items.about.label },
                {
                    href: "/about/journey",
                    icon: Route,
                    label: m.items.journey.label,
                    onClick: () => {
                        try {
                            sessionStorage.setItem("journey-return-to", "/menu");
                        } catch {
                            // storage tidak tersedia
                        }
                    },
                },
                { href: "/skills", icon: NavSkills, label: m.items.skills.label },
                { href: "/projects", icon: NavProjects, label: m.items.projects.label },
                { href: "/articles", icon: Newspaper, label: m.items.articles.label },
                { href: "/roadmap", icon: Map, label: m.items.roadmap.label },
                // { href: "/links", icon: Link2, label: m.items.links.label },
                { href: "/chat", icon: Send, label: m.items.contact.label },
                { href: "/chat", icon: Sparkles, label: m.items.assistant.label },
                { href: "/privacy", icon: Scale, label: m.items.privacy.label },
                { href: "/terms", icon: FileText, label: m.items.terms.label },
            ],
        },
        {
            title: m.categories.contentCreator,
            items: [
                { href: "#", icon: ChartNoAxesCombined, label: m.items.insights.label, soon: true },
                { href: "#", icon: Clapperboard, label: m.items.showreel.label, soon: true },
                { href: "#", icon: Megaphone, label: m.items.services.label, soon: true },
                { href: "/assets", icon: ShoppingBag, label: m.items.shop.label },
                { href: "/tools/slowed-reverb", icon: AudioWaveform, label: m.items.slowedReverb.label },
                { href: "/tools/8d-audio", icon: Orbit, label: m.items.eightDAudio.label },
                { href: "/tools/pdf-merge", icon: FileStack, label: m.items.pdfMerge.label },
                { href: "/tools/pdf-compress", icon: FileDown, label: m.items.pdfCompress.label },
            ],
        },
    ];

    return (
        <div className="space-y-8">

            {categories.map((category, categoryIndex) => (
                <BlurFade key={category.title} delay={categoryIndex * 0.1}>
                    <section>
                        <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-mist">
                            {category.title}
                        </h2>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                            {category.items.map((item, itemIndex) => {
                                const Icon = item.icon;
                                const content = (
                                    <>
                                        <Icon className="h-6 w-6 text-slate-600 dark:text-mist" />
                                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                                            {item.label}
                                        </span>
                                        {item.soon && (
                                            <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                                                {m.comingSoon}
                                            </span>
                                        )}
                                    </>
                                );

                                if (item.soon) {
                                    return (
                                        <BlurFade
                                            key={item.label}
                                            delay={itemIndex * 0.04}
                                        >
                                            <div
                                                className={`${cardBase} cursor-not-allowed opacity-50`}
                                            >
                                                {content}
                                            </div>
                                        </BlurFade>
                                    );
                                }

                                return (
                                    <BlurFade
                                        key={item.label}
                                        delay={itemIndex * 0.04}
                                    >
                                        <Link
                                            href={item.href}
                                            onClick={item.onClick}
                                            className={`${cardBase} hover:bg-slate-50 active:scale-[0.98] dark:hover:bg-[#27253B]`}
                                        >
                                            {content}
                                        </Link>
                                    </BlurFade>
                                );
                            })}
                        </div>
                    </section>
                </BlurFade>
            ))}
        </div>
    );
}
