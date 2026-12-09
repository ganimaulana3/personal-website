"use client";

import { useCallback, useRef, useState } from "react";
import { Pause, Play, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/components/global/I18nProvider";

interface Props {
  playing: boolean;
  onTogglePlay: () => void;
  onDownload: () => void;
  rendering: boolean;
  /** 0..1 — progress render, null jika idle */
  renderProgress: number | null;
  renderStageLabel?: string;
  /** 0..1 — posisi playback, null jika belum ada track */
  playbackFraction: number | null;
  /** detik — durasi output (sudah termasuk speed) */
  durationSec: number;
  onSeek: (fraction: number) => void;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function TransportBar({
  playing,
  onTogglePlay,
  onDownload,
  rendering,
  renderProgress,
  renderStageLabel,
  playbackFraction,
  durationSec,
  onSeek,
}: Props) {
  const { dict } = useI18n();
  const t = dict.tools.transport;
  const barRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const [dragFraction, setDragFraction] = useState<number | null>(null);

  const seekFromClientX = useCallback(
    (clientX: number) => {
      const el = barRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const f = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      setDragFraction(f);
      onSeek(f);
    },
    [onSeek]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      draggingRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      seekFromClientX(e.clientX);
    },
    [seekFromClientX]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (draggingRef.current) seekFromClientX(e.clientX);
    },
    [seekFromClientX]
  );

  const handlePointerUp = useCallback(() => {
    draggingRef.current = false;
    setDragFraction(null);
  }, []);

  const shownFraction = dragFraction ?? playbackFraction ?? 0;
  const currentSec = shownFraction * durationSec;

  return (
    <div className="flex flex-col gap-3">
      {/* Seekbar */}
      <div className="flex items-center gap-3">
        <span className="w-10 text-right text-[11px] tabular-nums text-slate-500 dark:text-mist/70">
          {formatTime(currentSec)}
        </span>
        <div
          ref={barRef}
          role="slider"
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(shownFraction * 100)}
          className="relative h-4 flex-1 cursor-pointer touch-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <div className="absolute top-1/2 h-1.5 w-full -translate-y-1/2 overflow-hidden rounded-full bg-slate-200 dark:bg-ink-800">
            <div
              className="h-full rounded-full bg-brand dark:bg-brand-soft"
              style={{ width: `${shownFraction * 100}%` }}
            />
          </div>
          <div
            className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-brand bg-white shadow-sm dark:border-brand-soft dark:bg-ink-900"
            style={{ left: `${shownFraction * 100}%` }}
          />
        </div>
        <span className="w-10 text-[11px] tabular-nums text-slate-500 dark:text-mist/70">
          {formatTime(durationSec)}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={onTogglePlay} disabled={rendering}>
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {playing ? t.pause : t.play}
        </Button>
        <Button variant="secondary" onClick={onDownload} disabled={rendering}>
          <Download className="h-4 w-4" />
          {rendering ? t.rendering : t.download}
        </Button>
      </div>

      {rendering && renderProgress !== null && (
        <div className="flex flex-col gap-1.5">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-ink-800">
            <div
              className="h-full rounded-full bg-brand transition-all dark:bg-brand-soft"
              style={{ width: `${Math.round(renderProgress * 100)}%` }}
            />
          </div>
          {renderStageLabel && (
            <span className="text-xs text-slate-500 dark:text-mist/70">
              {renderStageLabel} — {Math.round(renderProgress * 100)}%
            </span>
          )}
        </div>
      )}
    </div>
  );
}
