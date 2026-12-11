"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import { NavAbout, NavHome, NavProjects, NavSkills } from "@/components/icons/NavIcons";
import { useI18n } from "./I18nProvider";

type NavId = keyof Dictionary["nav"];

// Struktur data menggunakan SVG komponen langsung
export const items: ReadonlyArray<{
  id: NavId;
  href: string;
  label: string;
  icon: (props: React.SVGProps<SVGSVGElement>) => React.ReactNode;
}> = [
  {
    id: "home",
    href: "/",
    label: "Home",
    icon: NavHome,
  },
  {
    id: "about",
    href: "/about",
    label: "About",
    icon: NavAbout,
  },
  {
    id: "skills",
    href: "/skills",
    label: "Skills",
    icon: NavSkills,
  },
  {
    id: "projects",
    href: "/projects",
    label: "Projects",
    icon: NavProjects,
  },
  {
    id: "menu",
    href: "/menu",
    label: "Menu Lainnya",
    icon: (props: React.SVGProps<SVGSVGElement>) => <LayoutGrid {...props} />,
  },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { dict } = useI18n();

  if (
    pathname === "/menu" ||
    pathname === "/links" ||
    pathname === "/assets" ||
    pathname === "/privacy" ||
    pathname === "/terms" ||
    pathname.startsWith("/chat") ||
    pathname.split("/").filter(Boolean).length > 1
  )
    return null;

  const mainItems = items.filter(({ id }) => id !== "menu");
  const menuItem = items.find(({ id }) => id === "menu");

  const renderLink = ({ id, icon: Icon, href }: (typeof items)[number]) => {
    const isActive = pathname === href;
    return (
      <Link
        href={href}
        aria-current={isActive ? "page" : undefined}
        className={`flex flex-col items-center gap-0.5 whitespace-nowrap rounded-2xl px-2 py-1.5 text-[10px] font-semibold transition-all duration-200 ${
          isActive
            ? "bg-brand text-white shadow-md shadow-brand/30"
            : "text-slate-500 hover:text-slate-800 dark:text-mist dark:hover:text-slate-100"
        }`}
      >
        {/* Mengirimkan width & height via className/props tailwind ke komponen SVG */}
        <Icon className="h-5 w-5" />
        {dict.nav[id]}
      </Link>
    );
  };

  const cardClass =
    "rounded-[28px] border border-transparent bg-white p-2 shadow-[0_8px_30px_rgba(15,23,42,0.12)] transition-colors duration-300 dark:border-line dark:bg-ink-900 dark:shadow-[0_8px_30px_rgba(0,0,0,0.5)]";

  return (
    <div className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-md items-center justify-between gap-2 md:hidden">
      <nav className={`${cardClass} flex-1`}>
        <ul className="flex items-center justify-between">
          {mainItems.map((item) => (
            <li key={item.id}>{renderLink(item)}</li>
          ))}
        </ul>
      </nav>
      {menuItem && (
        <nav className={`${cardClass} shrink-0`}>
          <ul>
            <li>{renderLink(menuItem)}</li>
          </ul>
        </nav>
      )}
    </div>
  );
}
