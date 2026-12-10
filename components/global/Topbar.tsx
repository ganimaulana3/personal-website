"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Moon, Sun } from "lucide-react";
import { useTheme } from "./theme-provider";
import { items } from "./Navbar";
import LanguageSwitcher from "./LanguageSwitcher";
import { useI18n } from "./I18nProvider";
import { useScrolled } from "@/hooks/use-scrolled";

export default function Topbar() {
    const pathname = usePathname();
    const { theme, toggleTheme } = useTheme();
    const { dict } = useI18n();
    const scrolled = useScrolled();

    const isMenuPage = pathname === "/menu";
    const isSubpage =
        isMenuPage ||
        pathname === "/assets" ||
        pathname === "/articles" ||
        pathname === "/privacy" ||
        pathname === "/terms" ||
        pathname.startsWith("/chat") ||
        pathname.split("/").filter(Boolean).length > 1;
    const parentPath = pathname.split("/").slice(0, -1).join("/") || "/";
    // Halaman level-1 di luar section utama dibuka dari /menu, jadi back ke /menu.
    const topSegment = pathname.split("/").filter(Boolean)[0];
    const isToolsPage = pathname.startsWith("/tools");
    const backHref =
        isSubpage &&
        (pathname.split("/").filter(Boolean).length === 1 || isToolsPage) &&
        topSegment !== "about" &&
        topSegment !== "skills" &&
        topSegment !== "projects" &&
        topSegment !== "menu"
            ? "/menu"
            : parentPath;

    // Origin FAB chat & journey: back kembali ke halaman tempat link diklik.
    useEffect(() => {
        try {
            if (!pathname.startsWith("/chat")) {
                sessionStorage.removeItem("chat-fab-origin");
            }
            if (pathname !== "/about/journey") {
                sessionStorage.removeItem("journey-return-to");
            }
        } catch {
            // storage tidak tersedia
        }
    }, [pathname]);

    const readOrigin = (key: string) => {
        try {
            const origin = sessionStorage.getItem(key);
            return origin?.startsWith("/") ? origin : null;
        } catch {
            return null;
        }
    };
    const chatOrigin =
        isSubpage && pathname.startsWith("/chat")
            ? readOrigin("chat-fab-origin")
            : null;
    const journeyOrigin =
        isSubpage && pathname === "/about/journey"
            ? readOrigin("journey-return-to")
            : null;
    const resolvedBackHref = chatOrigin ?? journeyOrigin ?? backHref;

    return (
        <header
            className={`sticky top-0 z-40 hidden border-b backdrop-blur-md transition-colors duration-300 md:block ${
                scrolled
                    ? "border-slate-200 dark:border-line"
                    : "border-transparent bg-transparent dark:border-transparent"
            }`}
        >
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
                {/* Brand */}
                {isSubpage ? (
                    <Link
                        href={resolvedBackHref}
                        className="flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 shadow-sm transition-colors hover:bg-slate-50 dark:border-line dark:bg-surface-2 dark:text-mist dark:shadow-none dark:hover:bg-[#27253B]"
                    >
                        <ArrowLeft size={16} />
                    </Link>
                ) : (
                    <Link href="/" className="flex items-center gap-3">
                        <Image
                            src="/icon.png"
                            alt="Logo Gani Maulana"
                            width={36}
                            height={36}
                            className="h-9 w-9 rounded-xl object-cover"
                        />
                        {/* <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                            Gani Maulana
                        </span> */}
                    </Link>
                )}

                {/* Navigasi horizontal — disembunyikan di halaman menu */}
                {!isMenuPage && (
                <nav>
                    <ul className="flex items-center gap-1">
                        {items.map(({ id, icon: Icon, href }) => {
                            const isActive = pathname === href;
                            return (
                                <li key={id}>
                                    <Link
                                        href={href}
                                        aria-current={isActive ? "page" : undefined}
                                        className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-200 ${isActive
                                            ? "bg-brand text-white shadow-md shadow-brand/30"
                                            : "text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-mist dark:hover:bg-surface dark:hover:text-slate-100"
                                            }`}
                                    >
                                        <Icon className="h-4 w-4" />
                                        {dict.nav[id]}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
                )}

                <div className="flex items-center gap-2">
                    {/* Dropdown bahasa */}
                    <LanguageSwitcher />

                    {/* Tombol theme */}
                    <button
                        type="button"
                        onClick={toggleTheme}
                        aria-label={dict.common.toggleTheme}
                        className="flex h-10 items-center justify-center gap-2 rounded-full border px-4 shadow-sm transition-colors
                        border-slate-200 bg-white text-slate-600 hover:bg-slate-50
                        dark:border-line dark:bg-surface-2 dark:text-mist dark:shadow-none dark:hover:bg-[#27253B]"
                    >
                        {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
                    </button>
                </div>
            </div>
        </header>
    )
}