"use client";

import { useMemo, useState } from "react";
import { icons, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "cn";

const ICON_ENTRIES = Object.entries(icons)
  .filter(([key]) => /^[A-Z]/.test(key))
  .sort(([a], [b]) => a.localeCompare(b));

const RESULT_LIMIT = 120;

export function LucideIconPicker({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = q
      ? ICON_ENTRIES.filter(([key]) => key.toLowerCase().includes(q))
      : ICON_ENTRIES;
    return matches.slice(0, RESULT_LIMIT);
  }, [query]);

  const SelectedIcon = value ? icons[value as keyof typeof icons] : null;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari icon Lucide…"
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
            <SelectedIcon className="size-4" />
          ) : (
            <span className="text-destructive">{value} (tidak dikenal)</span>
          )}
          <span className="font-mono">{value}</span>
        </div>
      )}

      <div className="grid max-h-56 grid-cols-5 gap-1 overflow-y-auto rounded-lg border p-2 sm:grid-cols-7">
        {filtered.length === 0 ? (
          <p className="col-span-full py-6 text-center text-xs text-muted-foreground">
            Tidak ada icon yang cocok.
          </p>
        ) : (
          filtered.map(([key, Icon]) => {
            const active = value === key;
            return (
              <button
                key={key}
                type="button"
                title={key}
                onClick={() => onChange(active ? null : key)}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-md border px-1 py-1.5 transition-colors",
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-transparent hover:border-border hover:bg-muted"
                )}
              >
                <Icon className="size-4" />
              </button>
            );
          })
        )}
      </div>
      <p className="text-[11px] text-muted-foreground">
        {filtered.length >= RESULT_LIMIT
          ? `Menampilkan ${RESULT_LIMIT} icon pertama — persempit pencarian.`
          : `${ICON_ENTRIES.length} icon Lucide tersedia.`}
      </p>
    </div>
  );
}
