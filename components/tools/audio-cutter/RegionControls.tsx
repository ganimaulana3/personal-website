"use client";

import { useState } from "react";
import { Repeat } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useI18n } from "@/components/global/I18nProvider";
import {
  clampSelection,
  formatTimecode,
  parseTimecode,
} from "@/lib/audio/cutter";

interface Props {
  selectionStart: number;
  selectionEnd: number;
  duration: number;
  loopEnabled: boolean;
  onSelectionChange: (start: number, end: number) => void;
  onLoopChange: (enabled: boolean) => void;
}

/** Input teks timecode (m:ss.mmm) — commit saat blur/Enter, revert bila invalid */
function TimecodeInput({
  value,
  max,
  ariaLabel,
  onCommit,
}: {
  value: number;
  max: number;
  ariaLabel: string;
  onCommit: (sec: number) => void;
}) {
  // draft null = tidak sedang edit → tampilkan value terformat.
  // Dengan begitu perubahan eksternal (drag handle) langsung terlihat
  // tanpa effect/setState sinkron.
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft ?? formatTimecode(value);

  const commit = () => {
    const parsed = parseTimecode(text);
    setDraft(null);
    if (parsed === null) return;
    const clamped = Math.min(max, Math.max(0, parsed));
    if (clamped !== value) onCommit(clamped);
  };

  return (
    <Input
      value={text}
      inputMode="decimal"
      aria-label={ariaLabel}
      className="h-8 w-28 font-mono text-xs tabular-nums"
      onChange={(e) => setDraft(e.target.value)}
      onFocus={() => setDraft(formatTimecode(value))}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
      }}
    />
  );
}

export default function RegionControls({
  selectionStart,
  selectionEnd,
  duration,
  loopEnabled,
  onSelectionChange,
  onLoopChange,
}: Props) {
  const { dict } = useI18n();
  const t = dict.toolsAudioCutter.controls;
  const regionDur = Math.max(0, selectionEnd - selectionStart);

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-slate-500 dark:text-mist/70">
          {t.start}
        </span>
        <TimecodeInput
          value={selectionStart}
          max={duration}
          ariaLabel={t.start}
          onCommit={(sec) => {
            const next = clampSelection(sec, selectionEnd, duration);
            onSelectionChange(next.start, next.end);
          }}
        />
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-slate-500 dark:text-mist/70">
          {t.end}
        </span>
        <TimecodeInput
          value={selectionEnd}
          max={duration}
          ariaLabel={t.end}
          onCommit={(sec) => {
            const next = clampSelection(selectionStart, sec, duration);
            onSelectionChange(next.start, next.end);
          }}
        />
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-slate-500 dark:text-mist/70">
          {t.length}
        </span>
        <span className="rounded-lg bg-slate-100 px-2 py-1 font-mono text-xs tabular-nums text-slate-700 dark:bg-ink-800 dark:text-mist">
          {formatTimecode(regionDur)}
        </span>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <Repeat className="h-4 w-4 text-slate-400 dark:text-mist/60" />
        <span className="text-xs font-medium text-slate-500 dark:text-mist/70">
          {t.loop}
        </span>
        <Switch
          checked={loopEnabled}
          onCheckedChange={onLoopChange}
          aria-label={t.loop}
        />
      </div>
    </div>
  );
}
