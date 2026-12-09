"use client";

import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { useI18n } from "@/components/global/I18nProvider";
import type { PitchTempoSettings } from "@/lib/audio/pitch";

interface Props {
  value: PitchTempoSettings;
  onChange: (v: PitchTempoSettings) => void;
}

export default function PitchTempoControls({ value, onChange }: Props) {
  const { dict } = useI18n();
  const t = dict.tools.controls;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-mist/70">
            {t.speed}
          </span>
          <span className="text-xs tabular-nums text-slate-500 dark:text-mist/70">
            {value.speed.toFixed(2)}×
          </span>
        </div>
        <Slider
          value={[value.speed]}
          min={0.5}
          max={1.5}
          step={0.05}
          onValueChange={(v) => onChange({ ...value, speed: v[0] })}
        />
        <p className="text-[11px] leading-snug text-slate-400 dark:text-mist/60">
          {t.speedHint}
        </p>
      </div>

      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-mist/70">
          {t.preservePitch}
        </span>
        <Switch
          checked={value.preservePitch}
          onCheckedChange={(checked) =>
            onChange({ ...value, preservePitch: checked })
          }
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-mist/70">
            {t.pitch}
          </span>
          <span className="text-xs tabular-nums text-slate-500 dark:text-mist/70">
            {value.pitchSemitones > 0 ? "+" : ""}
            {value.pitchSemitones} st
          </span>
        </div>
        <Slider
          value={[value.pitchSemitones]}
          min={-12}
          max={12}
          step={1}
          onValueChange={(v) => onChange({ ...value, pitchSemitones: v[0] })}
        />
      </div>
    </div>
  );
}
