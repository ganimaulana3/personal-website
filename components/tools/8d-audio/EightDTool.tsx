"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, FileAudio, Headphones } from "lucide-react";
import { BlurFade } from "@/components/magicui/blur-fade";
import { useI18n } from "@/components/global/I18nProvider";
import AudioUploader from "../_shared/AudioUploader";
import TransportBar from "../_shared/TransportBar";
import ReverbControls from "../_shared/ReverbControls";
import EqControls from "../_shared/EqControls";
import PitchTempoControls from "../_shared/PitchTempoControls";
import SpatialControls from "./SpatialControls";
import OrbitVisualizer from "./OrbitVisualizer";
import { decodeAudioFile } from "@/lib/audio/engine";
import {
  isNeutralPitchTempo,
  processPitchTempo,
  type PitchTempoSettings,
} from "@/lib/audio/pitch";
import type { EqSettings } from "@/lib/audio/graph";
import { getPreset } from "@/lib/audio/presets";
import {
  DEFAULT_SPATIAL_SETTINGS,
  type SpatialQuickPreset,
  type SpatialSettings,
} from "@/lib/audio/spatial";
import {
  renderSpatialToWav,
  SpatialPreviewEngine,
  type SpatialRenderProgress,
} from "@/lib/audio/spatial-graph";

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

const DEFAULT_EQ: EqSettings = { low: 0, mid: 0, high: 0 };
const DEFAULT_WET = 0.5;
const DEFAULT_PRESET = "elve-den";
const NEUTRAL_PITCH_TEMPO: PitchTempoSettings = {
  speed: 1,
  pitchSemitones: 0,
  preservePitch: false,
};
const LONG_DURATION_SEC = 6 * 60;
const STAGE_WEIGHTS = { pitch: 0.5, fx: 0.4, encode: 0.1 } as const;
const PITCH_REPROCESS_DEBOUNCE_MS = 400;

export default function EightDTool() {
  const { dict } = useI18n();
  const tShared = dict.tools;
  const t = dict.tools8d;

  const [track, setTrack] = useState<LoadedTrack | null>(null);
  const [spatial, setSpatial] = useState<SpatialSettings>(DEFAULT_SPATIAL_SETTINGS);
  const [pitchTempo, setPitchTempo] = useState<PitchTempoSettings>(NEUTRAL_PITCH_TEMPO);
  const [eq, setEq] = useState<EqSettings>(DEFAULT_EQ);
  const [presetId, setPresetId] = useState(DEFAULT_PRESET);
  const [wet, setWet] = useState(DEFAULT_WET);
  const [volume, setVolume] = useState(0.8);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [loading, setLoading] = useState(false);
  const [rendering, setRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState<SpatialRenderProgress | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  // Mode Drift & pitch/tempo eksklusif admin — default false sampai API
  // mengonfirmasi.
  const [driftEnabled, setDriftEnabled] = useState(false);
  const [pitchTempoEnabled, setPitchTempoEnabled] = useState(false);

  const engineRef = useRef<SpatialPreviewEngine | null>(null);
  const driftEnabledRef = useRef(false);
  const pitchTempoEnabledRef = useRef(false);
  const sourceBufferRef = useRef<AudioBuffer | null>(null);
  const pitchTokenRef = useRef(0);
  const pitchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const trackRef = useRef<LoadedTrack | null>(null);
  const settingsRef = useRef({ spatial, pitchTempo, eq, presetId, wet, volume });

  useEffect(() => {
    settingsRef.current = { spatial, pitchTempo, eq, presetId, wet, volume };
  }, [spatial, pitchTempo, eq, presetId, wet, volume]);

  useEffect(() => {
    const engine = new SpatialPreviewEngine();
    engine.setOnEnded(() => {
      setPlaying(false);
      setCurrentTime(0);
    });
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Cek feature gate sekali saat mount — non-admin tidak melihat mode Drift
  // maupun kontrol pitch/tempo.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/tools/features")
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (data: {
          driftEnabled?: boolean;
          pitchTempoEnabled?: boolean;
        } | null) => {
          if (cancelled || !data) return;
          if (typeof data.driftEnabled === "boolean") {
            driftEnabledRef.current = data.driftEnabled;
            setDriftEnabled(data.driftEnabled);
          }
          if (typeof data.pitchTempoEnabled === "boolean") {
            pitchTempoEnabledRef.current = data.pitchTempoEnabled;
            setPitchTempoEnabled(data.pitchTempoEnabled);
            if (!data.pitchTempoEnabled) setPitchTempo(NEUTRAL_PITCH_TEMPO);
          }
        }
      )
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (pitchDebounceRef.current) clearTimeout(pitchDebounceRef.current);
    };
  }, []);

  // Poll posisi playback pada 60fps saat playing agar OrbitVisualizer & seekbar halus
  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    const tick = () => {
      if (engineRef.current) {
        setCurrentTime(engineRef.current.getCurrentTime());
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing]);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);
      setLoading(true);
      try {
        const decoded = await decodeAudioFile(file);
        sourceBufferRef.current = decoded;
        const s = settingsRef.current;
        // Preview = export: pitch/tempo diproses dulu ke buffer, lalu
        // engine 8D bekerja pada hasilnya (orbit curves ikut durasi baru).
        const processed = isNeutralPitchTempo(s.pitchTempo)
          ? decoded
          : await processPitchTempo(decoded, s.pitchTempo);
        const loaded: LoadedTrack = {
          name: file.name,
          buffer: processed,
          duration: processed.duration,
        };
        trackRef.current = loaded;
        setTrack(loaded);
        setPlaying(false);
        setCurrentTime(0);

        await engineRef.current?.load(
          processed,
          s.spatial,
          s.eq,
          { preset: getPreset(s.presetId), wet: s.wet },
          s.volume
        );
      } catch {
        setError(tShared.decodeError);
      } finally {
        setLoading(false);
      }
    },
    [tShared.decodeError]
  );

  const handleError = useCallback((message: string) => setError(message), []);

  const handleSpatial = useCallback((next: SpatialSettings) => {
    // Gate admin: drift dipaksa ke orbit bila fitur tidak diaktifkan.
    const gated =
      next.motion === "drift" && !driftEnabledRef.current
        ? { ...next, motion: "orbit" as const }
        : next;
    setSpatial(gated);
    void engineRef.current?.setSpatial(
      gated,
      getPreset(settingsRef.current.presetId)
    );
  }, []);

  // Proses ulang buffer sumber dengan pitch/tempo baru (SoundTouch offline),
  // lalu reload engine. Posisi playback dipertahankan sebagai fraksi.
  const reprocessPitchTempo = useCallback(
    async (pt: PitchTempoSettings) => {
      const src = sourceBufferRef.current;
      if (!src) return;
      const token = ++pitchTokenRef.current;
      const engine = engineRef.current;
      const prevTime = engine?.getCurrentTime() ?? 0;
      const prevDuration = trackRef.current?.duration ?? 0;
      const prevFraction =
        prevDuration > 0 ? Math.min(1, prevTime / prevDuration) : 0;

      setLoading(true);
      try {
        const processed = isNeutralPitchTempo(pt)
          ? src
          : await processPitchTempo(src, pt);
        if (token !== pitchTokenRef.current) return;

        const current = trackRef.current;
        const loaded: LoadedTrack = current
          ? {
              ...current,
              buffer: processed,
              duration: processed.duration,
            }
          : { name: "", buffer: processed, duration: processed.duration };
        trackRef.current = loaded;
        setTrack(loaded);

        const s = settingsRef.current;
        await engineRef.current?.load(
          processed,
          s.spatial,
          s.eq,
          { preset: getPreset(s.presetId), wet: s.wet },
          s.volume
        );
        engineRef.current?.seek(prevFraction);
        setCurrentTime(prevFraction * processed.duration);
      } catch {
        setError(tShared.decodeError);
      } finally {
        if (token === pitchTokenRef.current) setLoading(false);
      }
    },
    [tShared.decodeError]
  );

  const handlePitchTempo = useCallback(
    (v: PitchTempoSettings) => {
      // Gate admin: non-admin dipaksa netral (kontrol juga tidak dirender).
      const gated = pitchTempoEnabledRef.current ? v : NEUTRAL_PITCH_TEMPO;
      setPitchTempo(gated);
      if (pitchDebounceRef.current) clearTimeout(pitchDebounceRef.current);
      pitchDebounceRef.current = setTimeout(() => {
        void reprocessPitchTempo(gated);
      }, PITCH_REPROCESS_DEBOUNCE_MS);
    },
    [reprocessPitchTempo]
  );

  const handleApplyPreset = useCallback((preset: SpatialQuickPreset) => {
    const nextSpatial: SpatialSettings = {
      ...settingsRef.current.spatial,
      period: preset.period,
      width: preset.width,
      height: preset.height,
    };
    setSpatial(nextSpatial);
    setWet(preset.wet);
    void engineRef.current?.setSpatial(
      nextSpatial,
      getPreset(settingsRef.current.presetId)
    );
    engineRef.current?.setWet(preset.wet);
  }, []);

  const handleEq = useCallback((v: EqSettings) => {
    setEq(v);
    engineRef.current?.setEq(v);
  }, []);

  const handleWet = useCallback((v: number) => {
    setWet(v);
    engineRef.current?.setWet(v);
  }, []);

  const handlePreset = useCallback((id: string) => {
    setPresetId(id);
    void engineRef.current?.setReverbPreset(getPreset(id));
  }, []);

  const handleTogglePlay = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    setPlaying(engine.toggle());
  }, []);

  const handleSeek = useCallback((fraction: number) => {
    const current = trackRef.current;
    if (!current) return;
    engineRef.current?.seek(fraction);
    setCurrentTime(fraction * current.duration);
  }, []);

  const handleVolume = useCallback((v: number) => {
    setVolume(v);
    engineRef.current?.setVolume(v);
  }, []);

  const handleDownload = useCallback(async () => {
    const current = trackRef.current;
    if (!current || rendering) return;
    const s = settingsRef.current;
    setRendering(true);
    setRenderProgress({ stage: "pitch", fraction: 0 });
    try {
      const source = sourceBufferRef.current ?? current.buffer;
      const blob = await renderSpatialToWav(
        source,
        {
          spatial: s.spatial,
          eq: s.eq,
          reverb: { preset: getPreset(s.presetId), wet: s.wet },
          pitchTempo: s.pitchTempo,
        },
        (p) => setRenderProgress(p)
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const base = current.name.replace(/\.[^.]+$/, "");
      a.href = url;
      a.download = `${base}-8d.wav`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      setError(tShared.decodeError);
    } finally {
      setRendering(false);
      setRenderProgress(null);
    }
  }, [rendering, tShared.decodeError]);

  const weightedProgress = renderProgress
    ? renderProgress.stage === "pitch"
      ? renderProgress.fraction * STAGE_WEIGHTS.pitch
      : renderProgress.stage === "fx"
        ? STAGE_WEIGHTS.pitch + renderProgress.fraction * STAGE_WEIGHTS.fx
        : STAGE_WEIGHTS.pitch +
          STAGE_WEIGHTS.fx +
          renderProgress.fraction * STAGE_WEIGHTS.encode
    : null;

  const stageLabel = renderProgress
    ? renderProgress.stage === "pitch"
      ? tShared.transport.stagePitch
      : renderProgress.stage === "fx"
        ? t.stageSpatial
        : tShared.transport.stageEncode
    : undefined;

  const playbackFraction = track
    ? Math.min(1, Math.max(0, currentTime / Math.max(0.01, track.duration)))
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
        <div className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/5 px-3 py-1 text-xs font-medium text-brand dark:border-brand-soft/25 dark:bg-brand-soft/10 dark:text-brand-soft">
          <Headphones className="h-3.5 w-3.5" />
          <span>{t.headphoneNotice}</span>
        </div>
      </BlurFade>

      {/* Uploader */}
      <BlurFade delay={0.05}>
        <AudioUploader
          onFile={handleFile}
          onError={handleError}
          disabled={loading || rendering}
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

      {/* Track info + Visualizer + Transport */}
      {track && (
        <BlurFade delay={0.1}>
          <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-line dark:bg-ink-900">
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

              <OrbitVisualizer
                currentTime={currentTime}
                spatial={spatial}
                playing={playing}
              />
            </div>

            <TransportBar
              playing={playing}
              onTogglePlay={handleTogglePlay}
              onDownload={handleDownload}
              rendering={rendering}
              renderProgress={weightedProgress}
              renderStageLabel={stageLabel}
              playbackFraction={playbackFraction}
              durationSec={track.duration}
              onSeek={handleSeek}
              volume={volume}
              onVolumeChange={handleVolume}
            />
          </div>
        </BlurFade>
      )}

      {/* Controls */}
      {track && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <BlurFade delay={0.15}>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-line dark:bg-ink-900">
              <SpatialControls
                value={spatial}
                wet={wet}
                driftEnabled={driftEnabled}
                onChange={handleSpatial}
                onApplyPreset={handleApplyPreset}
              />
            </div>
          </BlurFade>
          <BlurFade delay={0.2}>
            <div className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-line dark:bg-ink-900">
              <ReverbControls
                presetId={presetId}
                wet={wet}
                onPresetChange={handlePreset}
                onWetChange={handleWet}
              />
              <div className="border-t border-slate-200/80 pt-4 dark:border-line/70">
                <EqControls eq={eq} onChange={handleEq} />
              </div>
            </div>
          </BlurFade>
          {pitchTempoEnabled && (
            <BlurFade delay={0.25}>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-line dark:bg-ink-900">
                <PitchTempoControls
                  value={pitchTempo}
                  onChange={handlePitchTempo}
                />
              </div>
            </BlurFade>
          )}
        </div>
      )}
    </div>
  );
}
