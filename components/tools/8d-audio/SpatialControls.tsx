"use client";

import {
  Dices,
  Headphones,
  Orbit,
  RotateCcw,
  RotateCw,
  Speaker,
  Waves,
} from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/components/global/I18nProvider";
import {
  SPATIAL_QUICK_PRESETS,
  type SpatialQuickPreset,
  type SpatialSettings,
} from "@/lib/audio/spatial";

interface Props {
  value: SpatialSettings;
  wet: number;
  /** false = mode Drift disembunyikan (fitur eksklusif admin) */
  driftEnabled: boolean;
  onChange: (next: SpatialSettings) => void;
  onApplyPreset: (preset: SpatialQuickPreset) => void;
}

export default function SpatialControls({
  value,
  wet,
  driftEnabled,
  onChange,
  onApplyPreset,
}: Props) {
  const { dict } = useI18n();
  const t = dict.tools8d.controls;
  const isDrift = value.motion === "drift";

  const isPresetActive = (p: SpatialQuickPreset) =>
    value.period === p.period &&
    Math.abs(value.width - p.width) < 0.01 &&
    Math.abs(wet - p.wet) < 0.01;

  const handleRandomize = () => {
    const nextSeed = Math.floor(Math.random() * 1_000_000) + 1;
    onChange({ ...value, seed: nextSeed });
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Quick Presets */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-mist/70">
          {t.presetsTitle}
        </span>
        <div className="flex flex-wrap gap-2">
          {SPATIAL_QUICK_PRESETS.map((preset) => {
            const active = isPresetActive(preset);
            return (
              <Button
                key={preset.id}
                type="button"
                size="sm"
                variant={active ? "default" : "outline"}
                onClick={() => onApplyPreset(preset)}
              >
                {t.presets[preset.id]}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Spatial Mode */}
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-mist/70">
          {t.mode}
        </span>
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            size="sm"
            variant={value.mode === "binaural" ? "default" : "outline"}
            onClick={() => onChange({ ...value, mode: "binaural" })}
            className="justify-center"
          >
            <Headphones className="h-3.5 w-3.5" />
            {t.modeBinaural}
          </Button>
          <Button
            type="button"
            size="sm"
            variant={value.mode === "speaker" ? "default" : "outline"}
            onClick={() => onChange({ ...value, mode: "speaker" })}
            className="justify-center"
          >
            <Speaker className="h-3.5 w-3.5" />
            {t.modeSpeaker}
          </Button>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-mist/70">
          {value.mode === "binaural" ? t.modeBinauralHint : t.modeSpeakerHint}
        </p>
      </div>

      {/* Motion Mode (Orbit / Drift + Randomize) */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-mist/70">
            {t.motion}
          </span>
          {isDrift && (
            <button
              type="button"
              onClick={handleRandomize}
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-brand transition-colors hover:bg-brand/10 dark:text-brand-soft dark:hover:bg-brand-soft/10"
            >
              <Dices className="h-3 w-3" />
              {t.randomize}
            </button>
          )}
        </div>
        <div className={`grid gap-2 ${driftEnabled ? "grid-cols-2" : "grid-cols-1"}`}>
          <Button
            type="button"
            size="sm"
            variant={value.motion === "orbit" ? "default" : "outline"}
            onClick={() => onChange({ ...value, motion: "orbit" })}
          >
            <Orbit className="h-3.5 w-3.5" />
            {t.motionOrbit}
          </Button>
          {driftEnabled && (
            <Button
              type="button"
              size="sm"
              variant={value.motion === "drift" ? "default" : "outline"}
              onClick={() => onChange({ ...value, motion: "drift" })}
            >
              <Waves className="h-3.5 w-3.5" />
              {t.motionDrift}
            </Button>
          )}
        </div>
        <p className="text-[11px] text-slate-500 dark:text-mist/70">
          {isDrift ? t.motionDriftHint : t.motionOrbitHint}
        </p>
      </div>

      {/* Orbit Period */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-mist/70">
            {t.period}
          </span>
          <span className="text-xs tabular-nums text-slate-500 dark:text-mist/70">
            {value.period}s
          </span>
        </div>
        <Slider
          value={[value.period]}
          min={4}
          max={30}
          step={1}
          onValueChange={(v) => onChange({ ...value, period: v[0] })}
        />
        <p className="text-[11px] text-slate-500 dark:text-mist/70">
          {t.periodHint}
        </p>
      </div>

      {/* Direction (Orbit only, disabled in Drift) */}
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-mist/70">
          {t.direction}
        </span>
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            size="sm"
            variant={value.direction === "cw" ? "default" : "outline"}
            disabled={isDrift}
            onClick={() => onChange({ ...value, direction: "cw" })}
          >
            <RotateCw className="h-3.5 w-3.5" />
            {t.directionCw}
          </Button>
          <Button
            type="button"
            size="sm"
            variant={value.direction === "ccw" ? "default" : "outline"}
            disabled={isDrift}
            onClick={() => onChange({ ...value, direction: "ccw" })}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.directionCcw}
          </Button>
        </div>
      </div>

      {/* Width */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-mist/70">
            {t.width}
          </span>
          <span className="text-xs tabular-nums text-slate-500 dark:text-mist/70">
            {Math.round(value.width * 100)}%
          </span>
        </div>
        <Slider
          value={[value.width]}
          min={0}
          max={1}
          step={0.01}
          onValueChange={(v) => onChange({ ...value, width: v[0] })}
        />
      </div>

      {/* Height (Binaural only) */}
      {value.mode === "binaural" && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-mist/70">
              {t.height}
            </span>
            <span className="text-xs tabular-nums text-slate-500 dark:text-mist/70">
              {Math.round(value.height * 100)}%
            </span>
          </div>
          <Slider
            value={[value.height]}
            min={0}
            max={1}
            step={0.01}
            onValueChange={(v) => onChange({ ...value, height: v[0] })}
          />
        </div>
      )}
    </div>
  );
}
