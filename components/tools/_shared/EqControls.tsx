"use client";

import { Slider } from "@/components/ui/slider";
import { useI18n } from "@/components/global/I18nProvider";
import type { EqSettings } from "@/lib/audio/graph";

interface Props {
  eq: EqSettings;
  onChange: (eq: EqSettings) => void;
}

const BANDS: { key: keyof EqSettings; labelKey: "eqLow" | "eqMid" | "eqHigh" }[] = [
  { key: "low", labelKey: "eqLow" },
  { key: "mid", labelKey: "eqMid" },
  { key: "high", labelKey: "eqHigh" },
];

export default function EqControls({ eq, onChange }: Props) {
  const { dict } = useI18n();
  const t = dict.tools.controls;

  return (
    <div className="flex flex-col gap-3">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-mist/70">
        {t.eqTitle}
      </span>
      {BANDS.map(({ key, labelKey }) => (
        <div key={key} className="flex items-center gap-3">
          <span className="w-10 text-xs font-medium text-slate-600 dark:text-slate-300">
            {t[labelKey]}
          </span>
          <Slider
            className="flex-1"
            value={[eq[key]]}
            min={-12}
            max={12}
            step={0.5}
            onValueChange={(v) => onChange({ ...eq, [key]: v[0] })}
          />
          <span className="w-12 text-right text-xs tabular-nums text-slate-500 dark:text-mist/70">
            {eq[key] > 0 ? `+${eq[key]}` : eq[key]} dB
          </span>
        </div>
      ))}
    </div>
  );
}
