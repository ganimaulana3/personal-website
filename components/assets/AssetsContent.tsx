"use client";

import { useMemo, useState } from "react";
import { Search, PackageOpen } from "lucide-react";
import AssetCard from "@/components/assets/AssetCard";
import { BlurFade } from "@/components/magicui/blur-fade";
import { useI18n } from "@/components/global/I18nProvider";
import {
  resolveAssetText,
  ASSET_TYPES,
  type AssetData,
  type AssetType,
} from "@/lib/assets";

type TypeFilter = "all" | AssetType;

export default function AssetsContent({ assets }: { assets: AssetData[] }) {
  const { locale, dict } = useI18n();
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [query, setQuery] = useState("");

  const filters: { key: TypeFilter; label: string }[] = [
    { key: "all", label: dict.assets.filters.all },
    ...ASSET_TYPES.map((t) => ({
      key: t as TypeFilter,
      label: dict.assets.filters[t],
    })),
  ];

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return assets.filter((asset) => {
      if (typeFilter !== "all" && asset.type !== typeFilter) return false;
      if (!q) return true;
      const { title, description } = resolveAssetText(asset, locale);
      const haystack = [
        title,
        description ?? "",
        asset.category ?? "",
        asset.fileName ?? "",
        ...asset.tags,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [assets, typeFilter, query, locale]);

  return (
    <div className="mx-auto flex w-full flex-col gap-6 pb-6 pt-4">
      {/* ===== HEADER ===== */}
      <BlurFade delay={0} className="flex flex-col items-center gap-2 text-center">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-brand dark:text-brand-soft">
          {dict.assets.eyebrow}
        </span>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {dict.assets.title}
        </h1>
        <p className="max-w-md text-sm text-slate-500 dark:text-mist">
          {dict.assets.subtitle}
        </p>
      </BlurFade>

      {/* ===== SEARCH + FILTERS ===== */}
      <BlurFade delay={0.05} className="flex flex-col gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.assets.searchPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-brand dark:border-line dark:bg-ink-900 dark:text-white dark:focus:border-brand-soft"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setTypeFilter(f.key)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                typeFilter === f.key
                  ? "bg-brand text-white dark:bg-brand-soft dark:text-ink-900"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-brand hover:text-brand dark:border-line dark:bg-ink-900 dark:text-mist dark:hover:border-brand dark:hover:text-brand-soft"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </BlurFade>

      {/* ===== GRID ===== */}
      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300 px-5 py-12 text-center dark:border-line">
          <PackageOpen className="h-8 w-8 text-slate-300 dark:text-mist" />
          <p className="text-sm font-semibold text-slate-600 dark:text-mist">
            {assets.length === 0
              ? dict.assets.emptyTitle
              : dict.assets.noResultsTitle}
          </p>
          <p className="text-xs text-slate-400 dark:text-mist">
            {assets.length === 0
              ? dict.assets.emptyText
              : dict.assets.noResultsText}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {visible.map((asset, i) => (
            <AssetCard
              key={asset.id}
              asset={asset}
              locale={locale}
              index={i}
            />
          ))}
        </div>
      )}
    </div>
  );
}
