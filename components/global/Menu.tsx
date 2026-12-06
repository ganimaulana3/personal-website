"use client";

import Link from "next/link";
import {
    Bot,
    Clapperboard,
    FolderGit2,
    House,
    Images,
    Mail,
    Megaphone,
    Music,
    ShoppingBag,
    Sparkles,
    User,
    Video,
    type LucideIcon,
} from "lucide-react";
import { useI18n } from "./I18nProvider";

type MenuEntry = {
    href: string;
    icon: LucideIcon;
    label: string;
    soon?: boolean;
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
                { href: "/", icon: House, label: m.items.home.label },
                { href: "/about", icon: User, label: m.items.about.label },
                { href: "/skills", icon: Sparkles, label: m.items.skills.label },
                { href: "/projects", icon: FolderGit2, label: m.items.projects.label },
                { href: "/contact", icon: Mail, label: m.items.contact.label },
                { href: "/chat", icon: Bot, label: m.items.assistant.label },
            ],
        },
        {
            title: m.categories.contentCreator,
            items: [
                { href: "#", icon: Clapperboard, label: m.items.showreel.label, soon: true },
                { href: "#", icon: Images, label: m.items.works.label, soon: true },
                { href: "#", icon: Megaphone, label: m.items.services.label, soon: true },
                { href: "#", icon: ShoppingBag, label: m.items.shop.label, soon: true },
                { href: "#", icon: Music, label: m.items.request.label, soon: true },
                { href: "#", icon: Video, label: m.items.tiktok.label, soon: true },
            ],
        },
    ];

    return (
        <div className="space-y-8">

            {categories.map((category) => (
                <section key={category.title}>
                    <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-mist">
                        {category.title}
                    </h2>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {category.items.map((item) => {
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
                                    <div
                                        key={item.label}
                                        className={`${cardBase} cursor-not-allowed opacity-50`}
                                    >
                                        {content}
                                    </div>
                                );
                            }

                            return (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    className={`${cardBase} hover:bg-slate-50 active:scale-[0.98] dark:hover:bg-[#27253B]`}
                                >
                                    {content}
                                </Link>
                            );
                        })}
                    </div>
                </section>
            ))}
        </div>
    );
}
