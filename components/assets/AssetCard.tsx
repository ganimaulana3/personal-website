import Image from "next/image";
import { AudioLines, Clapperboard, Download, Package, Sparkles } from "lucide-react";
import { BlurFade } from "@/components/magicui/blur-fade";
import { useI18n } from "@/components/global/I18nProvider";
import type { Locale } from "@/lib/i18n";
import {
  formatFileSize,
  resolveAssetText,
  type AssetData,
  type AssetType,
} from "@/lib/assets";

const TYPE_ICONS: Record<AssetType, typeof Package> = {
  preset: Sparkles,
  footage: Clapperboard,
  audio: AudioLines,
};

export default function AssetCard({
  asset,
  locale,
  index,
  variant = "grid",
}: {
  asset: AssetData;
  locale: Locale;
  index: number;
  variant?: "grid" | "list";
}) {
  const { dict } = useI18n();
  const { title, description } = resolveAssetText(asset, locale);
  const TypeIcon = TYPE_ICONS[asset.type];
  const size = formatFileSize(asset.fileSize);
  const isList = variant === "list";

  return (
    <BlurFade delay={0.05 * (index + 1)} className={isList ? undefined : "h-full"}>
      <article
        className={
          isList
            ? "group flex overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand hover:shadow-md dark:border-line dark:bg-ink-900 dark:hover:border-brand"
            : "group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand hover:shadow-md dark:border-line dark:bg-ink-900 dark:hover:border-brand"
        }
      >
        {/* Preview */}
        <div
          className={
            isList
              ? "relative aspect-video w-32 shrink-0 overflow-hidden bg-gradient-to-br from-brand/15 via-slate-100 to-slate-200 sm:w-48 dark:from-brand-soft/10 dark:via-surface-2 dark:to-ink-800"
              : "relative aspect-video w-full overflow-hidden bg-gradient-to-br from-brand/15 via-slate-100 to-slate-200 dark:from-brand-soft/10 dark:via-surface-2 dark:to-ink-800"
          }
        >
          {asset.previewUrl ? (
            <Image
              src={asset.previewUrl}
              alt={title}
              fill
              className="object-cover"
              sizes={isList ? "128px, 192px" : "(max-width: 640px) 100vw, 50vw"}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <TypeIcon className="h-10 w-10 text-brand/60 dark:text-brand-soft/60" />
            </div>
          )}
          <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
            {dict.assets.filters[asset.type]}
          </span>
          {asset.license === "free" && (
            <span className="absolute right-3 top-3 rounded-full bg-brand px-2.5 py-1 text-[10px] font-semibold text-white">
              {dict.assets.free}
            </span>
          )}
        </div>

        {/* Body */}
        <div
          className={
            isList
              ? "flex min-w-0 flex-1 flex-col justify-center gap-2 p-4 sm:p-5"
              : "flex flex-1 flex-col gap-2 p-4"
          }
        >
          <h3 className="truncate text-sm font-bold text-slate-800 dark:text-white">
            {title}
          </h3>
          {description && (
            <p className="line-clamp-2 text-xs text-slate-500 dark:text-mist">
              {description}
            </p>
          )}
          {(asset.category || size || asset.fileName) && (
            <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[11px] text-slate-400 dark:text-mist">
              {asset.category && (
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-medium capitalize dark:bg-surface-2">
                  {asset.category}
                </span>
              )}
              {size && <span>{size}</span>}
              {asset.fileName && (
                <span className="truncate">{asset.fileName}</span>
              )}
            </div>
          )}
          <a
            href={asset.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={
              isList
                ? "mt-3 inline-flex w-fit items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-brand-deep dark:bg-brand-soft dark:hover:bg-brand"
                : "mt-3 inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-brand-deep dark:bg-brand-soft dark:hover:bg-brand"
            }
          >
            <Download className="h-3.5 w-3.5" />
            {dict.assets.download}
          </a>
        </div>
      </article>
    </BlurFade>
  );
}
