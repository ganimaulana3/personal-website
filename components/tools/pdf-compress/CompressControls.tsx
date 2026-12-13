"use client";

import { useI18n } from "@/components/global/I18nProvider";
import {
  COMPRESS_PRESETS,
  type CompressImageFormat,
  type CompressPresetId,
} from "@/lib/pdf/compress";

interface Props {
  preset: CompressPresetId;
  format: CompressImageFormat;
  onPresetChange: (preset: CompressPresetId) => void;
  onFormatChange: (format: CompressImageFormat) => void;
  disabled?: boolean;
}

const PRESET_ORDER: CompressPresetId[] = ["extreme", "balance", "nearOriginal"];
const FORMAT_ORDER: CompressImageFormat[] = ["jpeg", "png"];

export default function CompressControls({
  preset,
  format,
  onPresetChange,
  onFormatChange,
  disabled,
}: Props) {
  const { dict } = useI18n();
  const t = dict.toolsPdfCompress;
  const activePreset = COMPRESS_PRESETS[preset];

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-line dark:bg-ink-950/40">
      {/* Preset segmented control */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            {t.presetLabel}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-mist/70">
            {activePreset.dpi} DPI
            {format === "jpeg"
              ? ` · JPEG ${Math.round(activePreset.jpegQuality * 100)}%`
              : " · PNG lossless"}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-slate-200 bg-white p-1 dark:border-line dark:bg-ink-900">
          {PRESET_ORDER.map((id) => {
            const active = preset === id;
            return (
              <button
                key={id}
                type="button"
                disabled={disabled}
                onClick={() => onPresetChange(id)}
                className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                  active
                    ? "bg-brand text-white dark:bg-brand-soft dark:text-ink-900"
                    : "text-slate-600 hover:bg-slate-100 dark:text-mist dark:hover:bg-white/5"
                }`}
              >
                {t.preset[id]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mode JPEG / PNG + Estimasi */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            {t.modeLabel}
          </span>
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-line dark:bg-ink-900">
            {FORMAT_ORDER.map((fmt) => {
              const active = format === fmt;
              return (
                <button
                  key={fmt}
                  type="button"
                  disabled={disabled}
                  onClick={() => onFormatChange(fmt)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                    active
                      ? "bg-brand text-white dark:bg-brand-soft dark:text-ink-900"
                      : "text-slate-600 hover:bg-slate-100 dark:text-mist dark:hover:bg-white/5"
                  }`}
                >
                  {t.mode[fmt]}
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-mist/70">
          {format === "jpeg"
            ? t.estimate.replace("{x}", String(activePreset.estimatedPercent))
            : t.estimatePng}
        </p>
      </div>
    </div>
  );
}
