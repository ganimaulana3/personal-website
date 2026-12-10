"use client";

import { Minus, Plus } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/components/global/I18nProvider";
import type { PitchTempoSettings } from "@/lib/audio/pitch";

interface Props {
  value: PitchTempoSettings;
  onChange: (v: PitchTempoSettings) => void;
}

const SPEED_MIN = 0.5;
const SPEED_MAX = 1.5;
const SPEED_STEP = 0.01;

export default function PitchTempoControls({ value, onChange }: Props) {
  const { dict } = useI18n();
  const t = dict.tools.controls;

  const setSpeed = (speed: number) => {
    const clamped = Math.min(
      SPEED_MAX,
      Math.max(SPEED_MIN, Math.round(speed * 100) / 100)
    );
    onChange({ ...value, speed: clamped });
  };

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
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="h-8 w-8 shrink-0"
            disabled={value.speed <= SPEED_MIN}
            onClick={() => setSpeed(value.speed - SPEED_STEP)}
            aria-label={t.speedDown}
          >
            <Minus className="h-3.5 w-3.5" />
          </Button>
          <Slider
            className="flex-1"
            value={[value.speed]}
            min={SPEED_MIN}
            max={SPEED_MAX}
            step={SPEED_STEP}
            onValueChange={(v) => setSpeed(v[0])}
          />
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="h-8 w-8 shrink-0"
            disabled={value.speed >= SPEED_MAX}
            onClick={() => setSpeed(value.speed + SPEED_STEP)}
            aria-label={t.speedUp}
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>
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
