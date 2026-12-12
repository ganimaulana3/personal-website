"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, FileAudio, Scissors } from "lucide-react";
import { BlurFade } from "@/components/magicui/blur-fade";
import { useI18n } from "@/components/global/I18nProvider";
import AudioUploader from "../_shared/AudioUploader";
import TransportBar from "../_shared/TransportBar";
import WaveformEditor from "./WaveformEditor";
import RegionControls from "./RegionControls";
import { decodeAudioFile, getAudioContext } from "@/lib/audio/engine";
import {
  clampSelection,
  computePeaks,
  sliceToWavBlob,
  type WaveformPeaks,
} from "@/lib/audio/cutter";

interface LoadedTrack {
  name: string;
  buffer: AudioBuffer;
  duration: number;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

const LONG_DURATION_SEC = 6 * 60;

/**
 * loopStart/loopEnd dideklarasikan `number` di lib.dom tetapi merupakan
 * AudioParam di browser modern. Set via AudioParam bila tersedia,
 * fallback assign properti biasa untuk implementasi lama.
 */
function setLoopPoint(
  src: AudioBufferSourceNode,
  key: "loopStart" | "loopEnd",
  value: number,
  time: number,
  smooth: boolean
) {
  const current = src[key] as unknown;
  if (current instanceof AudioParam) {
    if (smooth) current.setTargetAtTime(value, time, 0.02);
    else current.setValueAtTime(value, time);
  } else {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (src as any)[key] = value;
  }
}

export default function CutterTool() {
  const { dict } = useI18n();
  const tShared = dict.tools;
  const t = dict.toolsAudioCutter;

  const [track, setTrack] = useState<LoadedTrack | null>(null);
  const [peaks, setPeaks] = useState<WaveformPeaks | null>(null);
  const [selStart, setSelStart] = useState(0);
  const [selEnd, setSelEnd] = useState(0);
  const [playheadSec, setPlayheadSec] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [loopEnabled, setLoopEnabled] = useState(true);
  const [volume, setVolume] = useState(0.8);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const ctxTimeRef = useRef(0); // AudioContext.currentTime saat source distart
  const offsetRef = useRef(0); // posisi buffer (detik) saat start
  const playTokenRef = useRef(0);
  const selRef = useRef({ start: 0, end: 0 });
  const loopRef = useRef(true);
  const volumeRef = useRef(0.8);
  const trackRef = useRef<LoadedTrack | null>(null);
  const playheadSecRef = useRef(0);

  useEffect(() => {
    selRef.current = { start: selStart, end: selEnd };
  }, [selStart, selEnd]);
  useEffect(() => {
    loopRef.current = loopEnabled;
  }, [loopEnabled]);
  useEffect(() => {
    volumeRef.current = volume;
    if (gainRef.current) gainRef.current.gain.value = volume;
  }, [volume]);

  // Poll posisi playhead 60fps saat playing (pola sama seperti EightDTool)
  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    const tick = () => {
      const ctx = getAudioContext();
      const { start, end } = selRef.current;
      const loopDur = Math.max(0.001, end - start);
      const elapsed = ctx.currentTime - ctxTimeRef.current;
      let pos = offsetRef.current + elapsed;
      // Loop hanya wrap saat playhead melewati loopEnd — offset di luar
      // region (audition) tetap diputar linear sampai masuk region.
      if (loopRef.current && offsetRef.current <= end && pos >= end) {
        pos = start + (((pos - end) % loopDur) + loopDur) % loopDur;
      }
      const dur = trackRef.current?.duration;
      if (dur) pos = Math.min(pos, dur);
      setPlayheadSec(pos);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing]);

  // Cleanup source node saat unmount / ganti track
  const stopSource = useCallback(() => {
    playTokenRef.current += 1;
    const src = sourceRef.current;
    sourceRef.current = null;
    if (src) {
      src.onended = null;
      try {
        src.stop();
      } catch {
        // sudah stopped
      }
      src.disconnect();
    }
  }, []);

  useEffect(() => stopSource, [stopSource]);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);
      setLoading(true);
      stopSource();
      setPlaying(false);
      try {
        const decoded = await decodeAudioFile(file);
        const loaded: LoadedTrack = {
          name: file.name,
          buffer: decoded,
          duration: decoded.duration,
        };
        trackRef.current = loaded;
        setTrack(loaded);
        setPeaks(computePeaks(decoded));
        const s = clampSelection(0, decoded.duration, decoded.duration);
        setSelStart(s.start);
        setSelEnd(s.end);
        selRef.current = s;
        setPlayheadSec(0);

        // Gain node persistent per context — volume live-update
        const ctx = getAudioContext();
        if (!gainRef.current) {
          gainRef.current = ctx.createGain();
          gainRef.current.connect(ctx.destination);
        }
        gainRef.current.gain.value = volumeRef.current;
      } catch {
        setError(tShared.decodeError);
      } finally {
        setLoading(false);
      }
    },
    [stopSource, tShared.decodeError]
  );

  const handleError = useCallback((message: string) => setError(message), []);

  /** Start playback dari posisi buffer `offsetSec` (dalam detik) */
  const startPlayback = useCallback(
    (offsetSec: number) => {
      const current = trackRef.current;
      const gain = gainRef.current;
      if (!current || !gain) return;
      const ctx = getAudioContext();
      const { start, end } = selRef.current;
      // Offset boleh di mana pun dalam buffer — klik waveform untuk
      // audition titik tertentu, bukan hanya di dalam region.
      const offset = Math.min(Math.max(offsetSec, 0), current.duration - 0.001);

      stopSource();
      const src = ctx.createBufferSource();
      src.buffer = current.buffer;
      src.loop = loopRef.current;
      // loopStart/loopEnd adalah AudioParam di browser modern (meski lib.dom
      // mengetiknya number) — set via cast dengan fallback properti biasa.
      setLoopPoint(src, "loopStart", start, ctx.currentTime, false);
      setLoopPoint(src, "loopEnd", end, ctx.currentTime, false);
      src.connect(gain);

      const token = playTokenRef.current;
      src.onended = () => {
        if (playTokenRef.current !== token) return;
        sourceRef.current = null;
        setPlaying(false);
        setPlayheadSec(end);
      };

      if (loopRef.current) {
        src.start(0, offset);
      } else {
        // Non-loop: berhenti di akhir region bila mulai di dalamnya,
        // atau di akhir buffer bila audition di luar region.
        const inRegion = offset >= start && offset < end;
        const stopAt = inRegion ? end : current.duration;
        src.start(0, offset, Math.max(0.001, stopAt - offset));
      }
      sourceRef.current = src;
      ctxTimeRef.current = ctx.currentTime;
      offsetRef.current = offset;
      setPlaying(true);
      setPlayheadSec(offset);
    },
    [stopSource]
  );

  const handleTogglePlay = useCallback(() => {
    if (playing) {
      stopSource();
      setPlaying(false);
      return;
    }
    const { start, end } = selRef.current;
    const ph = playheadSecRef.current;
    const offset = ph >= start && ph < end ? ph : start;
    startPlayback(offset);
  }, [playing, startPlayback, stopSource]);

  useEffect(() => {
    playheadSecRef.current = playheadSec;
  }, [playheadSec]);

  const handleSeek = useCallback(
    (sec: number) => {
      setPlayheadSec(sec);
      if (playing) {
        // Lompat audio ke detik yang diklik (di-clamp ke durasi buffer)
        startPlayback(sec);
      }
    },
    [playing, startPlayback]
  );

  const handleSelectionChange = useCallback(
    (start: number, end: number) => {
      const next = clampSelection(start, end, trackRef.current?.duration ?? 0);
      setSelStart(next.start);
      setSelEnd(next.end);
      selRef.current = next;

      // Update loop points live bila sedang playing (mode loop).
      // Mode non-loop butuh restart karena duration start() tidak bisa diubah.
      const src = sourceRef.current;
      if (src && playing) {
        const ctx = getAudioContext();
        if (loopRef.current) {
          setLoopPoint(src, "loopStart", next.start, ctx.currentTime, true);
          setLoopPoint(src, "loopEnd", next.end, ctx.currentTime, true);
        } else {
          // Restart dari posisi playhead yang di-clamp ke region baru
          const ph = playheadSecRef.current;
          const offset =
            ph >= next.start && ph < next.end ? ph : next.start;
          startPlayback(offset);
        }
      }
    },
    [playing, startPlayback]
  );

  const handleDownload = useCallback(() => {
    const current = trackRef.current;
    if (!current) return;
    const { start, end } = selRef.current;
    const blob = sliceToWavBlob(current.buffer, start, end);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const base = current.name.replace(/\.[^.]+$/, "");
    a.href = url;
    a.download = `${base}-cut.wav`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }, []);

  const handleVolume = useCallback((v: number) => setVolume(v), []);

  const regionDur = Math.max(0, selEnd - selStart);
  const playbackFraction =
    regionDur > 0
      ? Math.min(1, Math.max(0, (playheadSec - selStart) / regionDur))
      : null;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 pb-6 pt-4">
      {/* Header */}
      <BlurFade delay={0} className="flex flex-col items-center gap-2 text-center">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-brand dark:text-brand-soft">
          {t.eyebrow}
        </span>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {t.title}
        </h1>
        <p className="max-w-xl text-sm text-slate-500 dark:text-mist/80">
          {t.subtitle}
        </p>
      </BlurFade>

      {/* Uploader */}
      <BlurFade delay={0.05}>
        <AudioUploader
          onFile={handleFile}
          onError={handleError}
          disabled={loading}
        />
      </BlurFade>

      {loading && (
        <p className="text-center text-sm text-slate-500 dark:text-mist/70">
          {tShared.transport.rendering}
        </p>
      )}

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </p>
      )}

      {track && track.duration > LONG_DURATION_SEC && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{t.longDurationWarning}</span>
        </div>
      )}

      {/* Waveform + Region + Transport */}
      {track && peaks && (
        <BlurFade delay={0.1}>
          <div className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-line dark:bg-ink-900">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand dark:bg-brand-soft/10 dark:text-brand-soft">
                  <FileAudio className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {track.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-mist/70">
                    {formatDuration(track.duration)}
                  </p>
                </div>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/5 px-3 py-1 text-xs font-medium text-brand dark:border-brand-soft/25 dark:bg-brand-soft/10 dark:text-brand-soft">
                <Scissors className="h-3.5 w-3.5" />
                <span>{t.regionBadge}</span>
              </div>
            </div>

            <WaveformEditor
              peaks={peaks}
              selectionStart={selStart}
              selectionEnd={selEnd}
              playheadSec={playheadSec}
              playing={playing}
              onSelectionChange={handleSelectionChange}
              onSeek={handleSeek}
            />

            <RegionControls
              selectionStart={selStart}
              selectionEnd={selEnd}
              duration={track.duration}
              loopEnabled={loopEnabled}
              onSelectionChange={handleSelectionChange}
              onLoopChange={setLoopEnabled}
            />

            <TransportBar
              playing={playing}
              onTogglePlay={handleTogglePlay}
              onDownload={handleDownload}
              rendering={false}
              renderProgress={null}
              playbackFraction={playbackFraction}
              durationSec={regionDur}
              onSeek={() => undefined}
              volume={volume}
              onVolumeChange={handleVolume}
              showSeek={false}
            />
          </div>
        </BlurFade>
      )}
    </div>
  );
}
