"use client";
import {createContext, Suspense, useContext, useEffect, useSyncExternalStore} from "react";
import { usePathname } from "next/navigation";

type Theme = "light" | "dark";

const ThemeContext = createContext<{
    theme: Theme;
    toggleTheme: () => void;
} | undefined>(undefined);

const listeners = new Set<() => void>();
const THEME_EVENT = "theme-change";

function readTheme(): Theme {
    const saved = localStorage.getItem("theme");
    // Default light — tidak mengikuti prefers-color-scheme.
    return saved === "dark" ? "dark" : "light";
}

function subscribe(callback: () => void) {
    listeners.add(callback);
    window.addEventListener("storage", callback);
    window.addEventListener(THEME_EVENT, callback);
    return () => {
        listeners.delete(callback);
        window.removeEventListener("storage", callback);
        window.removeEventListener(THEME_EVENT, callback);
    };
}

function getSnapshot(): Theme {
    return readTheme();
}

function getServerSnapshot(): Theme {
    return "light";
}

export function ThemeProvider({children}: {children: React.ReactNode}) {
    const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

    const toggleTheme = () => {
        const next: Theme = theme === "light" ? "dark" : "light";
        // Aktifkan transisi global sementara supaya pergantian theme smooth.
        document.documentElement.classList.add("theme-animating");
        localStorage.setItem("theme", next);
        window.dispatchEvent(new Event(THEME_EVENT));
        setTimeout(() => {
            document.documentElement.classList.remove("theme-animating");
        }, 400);
    };

    return (
        <ThemeContext.Provider value={{theme, toggleTheme}}>
            {children}
            <Suspense fallback={null}>
                <ThemePathnameSync theme={theme} />
            </Suspense>
        </ThemeContext.Provider>
    );
}

function ThemePathnameSync({ theme }: { theme: Theme }) {
    const pathname = usePathname();
    const isAdmin = pathname?.startsWith("/admin") ?? false;

    useEffect(() => {
        document.documentElement.classList.toggle("dark", !isAdmin && theme === "dark");
    }, [theme, isAdmin]);

    return null;
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) throw new Error("useTheme harus digunakan di dalam ThemeProvider");
    return context;
}
