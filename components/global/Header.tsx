"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Moon, Sun } from "lucide-react";
import { useTheme } from "../global/theme-provider";
import LanguageSwitcher from "./LanguageSwitcher";
import { useI18n } from "./I18nProvider";
import { useScrolled } from "@/hooks/use-scrolled";

export default function Header() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { dict } = useI18n();
  const scrolled = useScrolled();

  const isSubpage =
    pathname === "/menu" ||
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
      className={`sticky top-0 z-40 flex items-center justify-between px-5 py-4 backdrop-blur-md transition-colors duration-300 md:hidden ${
        scrolled
          ? "border-b border-slate-200 dark:border-line"
          : "border-b border-transparent bg-transparent dark:border-transparent"
      }`}
    >
      {isSubpage ? (
        <Link
          href={resolvedBackHref}
          className="flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 shadow-sm transition-colors hover:bg-slate-50 dark:border-line dark:bg-surface-2 dark:text-mist dark:shadow-none dark:hover:bg-[#27253B]"
        >
          <ArrowLeft size={16} />
        </Link>
      ) : (
        <Image
          src="/icon.png"
          alt="Logo Gani Maulana"
          width={40}
          height={40}
          className="h-10 w-10 rounded-xl object-cover"
        />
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
    </header>
  );
}
