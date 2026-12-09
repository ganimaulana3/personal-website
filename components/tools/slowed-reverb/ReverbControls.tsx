"use client";

import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useI18n } from "@/components/global/I18nProvider";
import { REVERB_PRESETS, getPreset } from "@/lib/audio/presets";

interface Props {
  presetId: string;
  wet: number; // 0..1
  onPresetChange: (id: string) => void;
  onWetChange: (wet: number) => void;
}

export default function ReverbControls({
  presetId,
  wet,
  onPresetChange,
  onWetChange,
}: Props) {
  const { dict } = useI18n();
  const t = dict.tools.controls;
  const isNone = getPreset(presetId).none === true;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-mist/70">
          {t.reverb}
        </span>
        <Select value={presetId} onValueChange={onPresetChange}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {REVERB_PRESETS.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.none ? t.noReverb : p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-mist/70">
            {t.wet}
          </span>
          <span className="text-xs tabular-nums text-slate-500 dark:text-mist/70">
            {Math.round(wet * 100)}%
          </span>
        </div>
        <Slider
          value={[wet]}
          min={0}
          max={1}
          step={0.01}
          disabled={isNone}
          onValueChange={(v) => onWetChange(v[0])}
        />
      </div>
    </div>
  );
}
