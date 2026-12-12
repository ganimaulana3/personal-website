"use client";

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { Maximize, ZoomIn, ZoomOut } from "lucide-react";
import { useI18n } from "@/components/global/I18nProvider";
import {
  clampSelection,
  MIN_REGION_SEC,
  type WaveformPeaks,
} from "@/lib/audio/cutter";

const MAX_PPS = 400;
const HANDLE_PX = 16;
const DEFAULT_HEIGHT = 160;
const EDGE_MARGIN = 0.08; // fraksi viewport untuk follow playhead

type DragMode = "start" | "end" | "move";

interface DragState {
  mode: DragMode;
  /** waktu grab relatif thd awal region (untuk mode move) */
  grabOffset: number;
  origStart: number;
  origEnd: number;
}

interface Props {
  peaks: WaveformPeaks;
  selectionStart: number;
  selectionEnd: number;
  /** posisi playhead dalam detik (0..duration) */
  playheadSec: number;
  playing: boolean;
  onSelectionChange: (start: number, end: number) => void;
  /** klik pada waveform → pindahkan playhead ke detik tsb */
  onSeek: (sec: number) => void;
  height?: number;
}

function timeToX(sec: number, scrollSec: number, pps: number): number {
  return (sec - scrollSec) * pps;
}

export default function WaveformEditor({
  peaks,
  selectionStart,
  selectionEnd,
  playheadSec,
  playing,
  onSelectionChange,
  onSeek,
  height = DEFAULT_HEIGHT,
}: Props) {
  const { dict } = useI18n();
  const t = dict.toolsAudioCutter.editor;

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<DragState | null>(null);
  /** klik-tanpa-gerak di dalam region → seek, bukan drag */
  const clickRef = useRef<{ sec: number; x: number; moved: boolean } | null>(
    null
  );
  const [size, setSize] = useState({ w: 0, h: height });
  /** null = fit seluruh lagu */
  const [ppsState, setPpsState] = useState<number | null>(null);
  const [scrollSec, setScrollSec] = useState(0);
  const [lastHandle, setLastHandle] = useState<"start" | "end">("start");
  const [, forceRedraw] = useReducer((x: number) => x + 1, 0);

  const duration = peaks.duration;

  // ResizeObserver → ukuran canvas (dpr-aware)
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect;
      setSize({ w: Math.max(1, r.width), h: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [height]);

  const fitPps =
    duration > 0 && size.w > 0 ? size.w / duration : MAX_PPS;
  const pps = Math.min(MAX_PPS, Math.max(fitPps, ppsState ?? fitPps));
  const viewDur = size.w / pps;
  const maxScroll = Math.max(0, duration - viewDur);

  /** Bila seluruh region keluar viewport, kembalikan ke tengah region */
  const keepSelectionVisible = useCallback(
    (s: number, vd: number) => {
      const viewEnd = s + vd;
      if (selectionEnd < s || selectionStart > viewEnd) {
        const selC = (selectionStart + selectionEnd) / 2;
        return Math.min(
          Math.max(0, selC - vd / 2),
          Math.max(0, duration - vd)
        );
      }
      return s;
    },
    [selectionStart, selectionEnd, duration]
  );

  // Nilai terbaru untuk loop rAF di bawah (hindari dependency churn)
  const maxScrollRef = useRef(maxScroll);
  const viewDurRef = useRef(viewDur);
  const playheadRef = useRef(playheadSec);
  const selStartRef = useRef(selectionStart);
  const selEndRef = useRef(selectionEnd);
  const playingRef = useRef(playing);
  useEffect(() => {
    maxScrollRef.current = maxScroll;
    viewDurRef.current = viewDur;
    playheadRef.current = playheadSec;
    selStartRef.current = selectionStart;
    selEndRef.current = selectionEnd;
    playingRef.current = playing;
  });

  // Clamp scroll ke range valid + follow playhead saat keluar viewport.
  // Dijalankan di rAF (bukan sinkron di effect body) agar tidak cascading render.
  // Follow hanya aktif bila playhead dekat region — audition di luar
  // selection tidak menyeret viewport sehingga handle tetap terlihat.
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setScrollSec((s) => {
        const maxS = maxScrollRef.current;
        const clamped = Math.min(Math.max(0, s), maxS);
        const vd = viewDurRef.current;
        const ph = playheadRef.current;
        if (vd <= 0) return clamped;
        const rs = selStartRef.current;
        const re = selEndRef.current;
        const regionPad = vd * 0.15;
        const nearRegion = ph >= rs - regionPad && ph <= re + regionPad;
        const lo = clamped + vd * EDGE_MARGIN;
        const hi = clamped + vd * (1 - EDGE_MARGIN);
        // Hanya follow saat playing DAN playhead dekat region —
        // scroll manual saat paused tidak pernah ditarik balik.
        if (playingRef.current && nearRegion && (ph < lo || ph > hi)) {
          return Math.min(Math.max(0, ph - vd / 2), maxS);
        }
        return clamped;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Redraw saat ganti theme (class .dark di <html>)
  useEffect(() => {
    const onTheme = () => forceRedraw();
    window.addEventListener("theme-change", onTheme);
    return () => window.removeEventListener("theme-change", onTheme);
  }, []);

  // Render canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || size.w <= 0) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(size.w * dpr);
    canvas.height = Math.round(size.h * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size.w, size.h);

    const styles = getComputedStyle(canvas);
    const isDark = document.documentElement.classList.contains("dark");
    const accent = (
      isDark
        ? styles.getPropertyValue("--color-brand-soft") || "#22D3EE"
        : styles.getPropertyValue("--color-brand-deep") || "#0E7490"
    ).trim();
    const barColor = isDark ? "#94a3b8" : "#64748b";

    const mid = size.h / 2;
    const amp = size.h * 0.46;
    const { min, max, bucketSize, sampleRate } = peaks;
    const bucketCount = min.length;
    const t0 = scrollSec;
    const selX0 = timeToX(selectionStart, t0, pps);
    const selX1 = timeToX(selectionEnd, t0, pps);

    // Waveform bars per pixel-column
    for (let x = 0; x < size.w; x++) {
      const ta = t0 + x / pps;
      const tb = t0 + (x + 1) / pps;
      const fA = Math.max(0, Math.floor(ta * sampleRate));
      const fB = Math.min(
        peaks.sampleRate * duration,
        Math.ceil(tb * sampleRate)
      );
      const bStart = Math.min(
        bucketCount - 1,
        Math.floor(fA / bucketSize)
      );
      const bEnd = Math.max(
        0,
        Math.min(bucketCount - 1, Math.floor(fB / bucketSize))
      );
      let mn = 1;
      let mx = -1;
      for (let b = bStart; b <= bEnd; b++) {
        if (min[b] < mn) mn = min[b];
        if (max[b] > mx) mx = max[b];
      }
      if (mx < mn) continue;
      const inSel = ta >= selectionStart && tb <= selectionEnd;
      ctx.fillStyle = inSel ? accent : barColor;
      const yTop = mid - mx * amp;
      const yBot = mid - mn * amp;
      ctx.fillRect(x, yTop, 1, Math.max(1, yBot - yTop));
    }

    // Dim area di luar selection
    ctx.fillStyle = isDark
      ? "rgba(2,6,23,0.45)"
      : "rgba(241,245,249,0.55)";
    if (selX0 > 0) ctx.fillRect(0, 0, selX0, size.h);
    if (selX1 < size.w) ctx.fillRect(selX1, 0, size.w - selX1, size.h);

    // Border selection + handles
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(selX0 + 0.75, 0);
    ctx.lineTo(selX0 + 0.75, size.h);
    ctx.moveTo(selX1 - 0.75, 0);
    ctx.lineTo(selX1 - 0.75, size.h);
    ctx.stroke();
    for (const hx of [selX0, selX1]) {
      ctx.fillStyle = accent;
      ctx.fillRect(hx - 3, 0, 6, size.h);
      // grip dots
      ctx.fillStyle = isDark ? "#0f172a" : "#ffffff";
      for (let gy = size.h / 2 - 12; gy <= size.h / 2 + 12; gy += 8) {
        ctx.beginPath();
        ctx.arc(hx, gy, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Playhead
    const phX = timeToX(playheadSec, t0, pps);
    if (phX >= -2 && phX <= size.w + 2) {
      ctx.strokeStyle = isDark ? "#f87171" : "#dc2626";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(phX, 0);
      ctx.lineTo(phX, size.h);
      ctx.stroke();
      ctx.fillStyle = ctx.strokeStyle;
      ctx.beginPath();
      ctx.moveTo(phX - 5, 0);
      ctx.lineTo(phX + 5, 0);
      ctx.lineTo(phX, 7);
      ctx.closePath();
      ctx.fill();
    }
  }, [
    peaks,
    selectionStart,
    selectionEnd,
    playheadSec,
    pps,
    scrollSec,
    size,
    duration,
  ]);

  const secFromClientX = useCallback(
    (clientX: number): number => {
      const canvas = canvasRef.current;
      if (!canvas) return 0;
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      return Math.min(
        duration,
        Math.max(0, scrollSec + x / pps)
      );
    },
    [duration, pps, scrollSec]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (duration <= 0) return;
      const sec = secFromClientX(e.clientX);
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const selX0 = timeToX(selectionStart, scrollSec, pps);
      const selX1 = timeToX(selectionEnd, scrollSec, pps);

      let mode: DragMode;
      if (Math.abs(x - selX0) <= HANDLE_PX) mode = "start";
      else if (Math.abs(x - selX1) <= HANDLE_PX) mode = "end";
      else if (sec > selectionStart && sec < selectionEnd) mode = "move";
      else {
        // klik di luar region → seek playhead
        onSeek(sec);
        return;
      }

      dragRef.current = {
        mode,
        grabOffset: sec - selectionStart,
        origStart: selectionStart,
        origEnd: selectionEnd,
      };
      clickRef.current =
        mode === "move" ? { sec, x: e.clientX, moved: false } : null;
      if (mode !== "move") setLastHandle(mode);
      canvas.setPointerCapture(e.pointerId);
      e.preventDefault();
    },
    [duration, secFromClientX, selectionStart, selectionEnd, scrollSec, pps, onSeek]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const click = clickRef.current;
      if (click && Math.abs(e.clientX - click.x) > 4) click.moved = true;
      const drag = dragRef.current;
      if (!drag || duration <= 0) return;
      const sec = secFromClientX(e.clientX);
      const { origStart, origEnd } = drag;
      const regionDur = origEnd - origStart;

      if (drag.mode === "move") {
        // geser region menjaga durasi; grabOffset = jarak grab thd start
        const newStart = Math.min(
          Math.max(0, sec - drag.grabOffset),
          duration - regionDur
        );
        const next = clampSelection(newStart, newStart + regionDur, duration);
        onSelectionChange(next.start, next.end);
      } else if (drag.mode === "start") {
        const next = clampSelection(
          Math.min(sec, origEnd - MIN_REGION_SEC),
          origEnd,
          duration
        );
        onSelectionChange(next.start, next.end);
      } else {
        const next = clampSelection(
          origStart,
          Math.max(sec, origStart + MIN_REGION_SEC),
          duration
        );
        onSelectionChange(next.start, next.end);
      }

      // Auto-scroll: jaga posisi drag tetap terlihat di viewport
      setScrollSec((s) => {
        const margin = viewDur * 0.08;
        if (sec < s + margin || sec > s + viewDur - margin) {
          return Math.min(Math.max(0, sec - viewDur * 0.5), maxScroll);
        }
        return s;
      });
    },
    [
      duration,
      secFromClientX,
      onSelectionChange,
      viewDur,
      maxScroll,
    ]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      // Klik di dalam region tanpa gerakan berarti seek playhead
      if (clickRef.current && !clickRef.current.moved) {
        onSeek(clickRef.current.sec);
      }
      clickRef.current = null;
      dragRef.current = null;
      e.currentTarget.releasePointerCapture(e.pointerId);
    },
    [onSeek]
  );

  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLCanvasElement>) => {
      if (duration <= 0 || size.w <= 0) return;
      if (e.ctrlKey || e.metaKey) {
        // zoom ke kursor
        const sec = secFromClientX(e.clientX);
        const next = Math.min(
          MAX_PPS,
          Math.max(fitPps, pps * (e.deltaY < 0 ? 1.25 : 0.8))
        );
        setPpsState(next);
        const newViewDur = size.w / next;
        const anchored = Math.min(
          Math.max(0, sec - (e.clientX / size.w) * newViewDur),
          Math.max(0, duration - newViewDur)
        );
        setScrollSec(keepSelectionVisible(anchored, newViewDur));
      } else {
        // scroll horizontal
        const deltaSec = (e.deltaY + e.deltaX) / pps;
        setScrollSec((s) => Math.min(Math.max(0, s + deltaSec), maxScroll));
      }
    },
    [
      duration,
      size.w,
      pps,
      fitPps,
      maxScroll,
      secFromClientX,
      keepSelectionVisible,
    ]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (duration <= 0) return;
      const step = e.shiftKey ? 0.1 : 0.01;
      if (e.key === "[") {
        const next = clampSelection(playheadSec, selectionEnd, duration);
        onSelectionChange(next.start, next.end);
        setLastHandle("start");
      } else if (e.key === "]") {
        const next = clampSelection(selectionStart, playheadSec, duration);
        onSelectionChange(next.start, next.end);
        setLastHandle("end");
      } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        const delta = (e.key === "ArrowLeft" ? -step : step);
        let edgeSec: number;
        if (lastHandle === "start") {
          const next = clampSelection(
            selectionStart + delta,
            selectionEnd,
            duration
          );
          onSelectionChange(next.start, next.end);
          edgeSec = next.start;
        } else {
          const next = clampSelection(
            selectionStart,
            selectionEnd + delta,
            duration
          );
          onSelectionChange(next.start, next.end);
          edgeSec = next.end;
        }
        // Auto-scroll mengikuti handle yang digeser keyboard
        setScrollSec((s) => {
          const margin = viewDur * 0.08;
          if (edgeSec < s + margin || edgeSec > s + viewDur - margin) {
            return Math.min(Math.max(0, edgeSec - viewDur * 0.5), maxScroll);
          }
          return s;
        });
      }
    },
    [
      duration,
      playheadSec,
      selectionStart,
      selectionEnd,
      lastHandle,
      onSelectionChange,
      viewDur,
      maxScroll,
    ]
  );

  const zoomBy = useCallback(
    (factor: number) => {
      // Hitung dari pps efektif (bukan ppsState mentah) agar tidak
      // melompat setelah resize mengubah fitPps.
      const cur = Math.min(MAX_PPS, Math.max(fitPps, ppsState ?? fitPps));
      const next = Math.min(MAX_PPS, Math.max(fitPps, cur * factor));
      setPpsState(next);

      // Jaga anchor tetap di posisi layar yang sama: utamakan playhead
      // bila sedang terlihat, fallback ke tengah region.
      const anchor =
        playheadSec >= scrollSec && playheadSec <= scrollSec + viewDur
          ? playheadSec
          : (selectionStart + selectionEnd) / 2;
      const rel = viewDur > 0 ? (anchor - scrollSec) / viewDur : 0.5;
      const newViewDur = size.w / next;
      const anchored = Math.min(
        Math.max(0, anchor - rel * newViewDur),
        Math.max(0, duration - newViewDur)
      );
      setScrollSec(keepSelectionVisible(anchored, newViewDur));
    },
    [
      fitPps,
      ppsState,
      size.w,
      scrollSec,
      viewDur,
      playheadSec,
      selectionStart,
      selectionEnd,
      duration,
      keepSelectionVisible,
    ]
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-500 dark:text-mist/70">
          {t.waveformLabel}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={t.zoomOut}
            onClick={() => zoomBy(1 / 1.5)}
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-mist/70 dark:hover:bg-ink-800 dark:hover:text-mist"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label={t.fitView}
            onClick={() => {
              setPpsState(null);
              setScrollSec(0);
            }}
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-mist/70 dark:hover:bg-ink-800 dark:hover:text-mist"
          >
            <Maximize className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label={t.zoomIn}
            onClick={() => zoomBy(1.5)}
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-mist/70 dark:hover:bg-ink-800 dark:hover:text-mist"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={wrapRef}
        className="relative w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-line dark:bg-ink-950"
        style={{ height }}
        tabIndex={0}
        role="application"
        aria-label={t.ariaLabel}
        onKeyDown={handleKeyDown}
      >
        <canvas
          ref={canvasRef}
          className="block h-full w-full cursor-crosshair touch-none select-none outline-none"
          style={{ width: "100%", height: "100%" }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
        />
      </div>
      <p className="text-[11px] text-slate-400 dark:text-mist/50">
        {playing ? t.dragHintPlaying : t.dragHint}
      </p>
    </div>
  );
}
