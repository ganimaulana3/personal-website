"use client";

import { createElement, useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Icon as IconifyIcon } from "@iconify/react";
import { Input } from "@/components/ui/input";
import { cn } from "cn";
import {
  getSkillIcon,
  ICONIFY_KEY_PREFIX,
} from "@/components/skills/skillIconRegistry";
import { SKILL_ICON_KEYS } from "@/components/skills/skillIconKeys";

const RESULT_LIMIT = 120;
const ICONIFY_RESULT_LIMIT = 48;
const ICONIFY_SEARCH_URL = "https://api.iconify.design/search";
// Kumpulan icon Iconify yang monochrome (ikut warna teks / theme mode).
const ICONIFY_PREFIXES =
  "lucide,mdi,mdi-light,tabler,ph,solar,heroicons-outline,heroicons-solid,simple-icons,logos,fluent,ri,mingcute";

function iconLabel(key: string) {
  if (key.startsWith(ICONIFY_KEY_PREFIX)) return key.slice(ICONIFY_KEY_PREFIX.length);
  return key.startsWith("devicon-") ? key.slice("devicon-".length) : key;
}

export function SkillIconPicker({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  const [query, setQuery] = useState("");
  const [iconify, setIconify] = useState<{
    query: string;
    icons: string[];
    loading: boolean;
    error: boolean;
  }>({ query: "", icons: [], loading: false, error: false });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = q
      ? SKILL_ICON_KEYS.filter((k) => k.toLowerCase().includes(q))
      : SKILL_ICON_KEYS;
    return matches.slice(0, RESULT_LIMIT);
  }, [query]);

  // Pencarian remote ke Iconify API (hanya saat query >= 2 karakter).
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIconify({ query: q, icons: [], loading: true, error: false });
      try {
        const params = new URLSearchParams({
          query: q,
          limit: String(ICONIFY_RESULT_LIMIT),
          prefixes: ICONIFY_PREFIXES,
        });
        const res = await fetch(`${ICONIFY_SEARCH_URL}?${params}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`Iconify search ${res.status}`);
        const data = (await res.json()) as { icons?: string[] };
        setIconify({
          query: q,
          icons: data.icons ?? [],
          loading: false,
          error: false,
        });
      } catch {
        if (!controller.signal.aborted) {
          setIconify({ query: q, icons: [], loading: false, error: true });
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const SelectedIcon = getSkillIcon(value);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari icon…"
            className="pl-7"
          />
        </div>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-xs text-muted-foreground underline-offset-2 hover:underline"
          >
            Reset
          </button>
        )}
      </div>

      {value && (
        <div className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-xs">
          <span className="text-muted-foreground">Terpilih:</span>
          {SelectedIcon ? (
            createElement(SelectedIcon, { size: 18 })
          ) : (
            <span className="text-destructive">{value} (tidak dikenal)</span>
          )}
          <span className="font-mono">{value}</span>
        </div>
      )}

      <div className="grid max-h-56 grid-cols-4 gap-1.5 overflow-y-auto rounded-lg border p-2 sm:grid-cols-6">
        {filtered.length === 0 ? (
          <p className="col-span-full py-6 text-center text-xs text-muted-foreground">
            Tidak ada icon yang cocok.
          </p>
        ) : (
          filtered.map((key) => {
            const Icon = getSkillIcon(key)!;
            const active = value === key;
            return (
              <button
                key={key}
                type="button"
                title={key}
                onClick={() => onChange(active ? null : key)}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-md border px-1 py-2 text-[9px] transition-colors",
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-transparent hover:border-border hover:bg-muted"
                )}
              >
                <Icon size={20} />
                <span className="w-full truncate text-center">
                  {iconLabel(key)}
                </span>
              </button>
            );
          })
        )}
      </div>

      {query.trim().length >= 2 && (
        <div className="space-y-2">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            Iconify{" "}
            <span className="font-normal normal-case">
              — ikon dari koleksi eksternal, ikut warna teks (theme mode)
            </span>
          </p>
          <div className="grid max-h-56 grid-cols-4 gap-1.5 overflow-y-auto rounded-lg border p-2 sm:grid-cols-6">
            {iconify.query !== query.trim() || iconify.loading ? (
              <p className="col-span-full py-6 text-center text-xs text-muted-foreground">
                Mencari di Iconify…
              </p>
            ) : iconify.error ? (
              <p className="col-span-full py-6 text-center text-xs text-muted-foreground">
                Gagal menghubungi Iconify API.
              </p>
            ) : iconify.icons.length === 0 ? (
              <p className="col-span-full py-6 text-center text-xs text-muted-foreground">
                Tidak ada icon Iconify yang cocok.
              </p>
            ) : (
              iconify.icons.map((iconId) => {
                const key = `${ICONIFY_KEY_PREFIX}${iconId}`;
                const active = value === key;
                return (
                  <button
                    key={key}
                    type="button"
                    title={key}
                    onClick={() => onChange(active ? null : key)}
                    className={cn(
                      "flex flex-col items-center gap-1 rounded-md border px-1 py-2 text-[9px] transition-colors",
                      active
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-transparent hover:border-border hover:bg-muted"
                    )}
                  >
                    <IconifyIcon icon={iconId} width={20} height={20} />
                    <span className="w-full truncate text-center">
                      {iconId}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      <p className="text-[11px] text-muted-foreground">
        {filtered.length >= RESULT_LIMIT
          ? `Menampilkan ${RESULT_LIMIT} icon pertama — persempit pencarian.`
          : `${SKILL_ICON_KEYS.length} icon tersedia (custom + Devicon).`}
        {" "}Iconify dicari online via api.iconify.design.
      </p>
    </div>
  );
}
