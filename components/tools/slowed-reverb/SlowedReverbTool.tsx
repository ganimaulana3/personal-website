"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FileAudio } from "lucide-react";
import { BlurFade } from "@/components/magicui/blur-fade";
import { useI18n } from "@/components/global/I18nProvider";
import AudioUploader from "../_shared/AudioUploader";
import PitchTempoControls from "../_shared/PitchTempoControls";
import ReverbControls from "../_shared/ReverbControls";
import EqControls from "../_shared/EqControls";
import TransportBar from "../_shared/TransportBar";
import { decodeAudioFile } from "@/lib/audio/engine";
import { PreviewEngine } from "@/lib/audio/preview";
import { renderToWav, type RenderProgress } from "@/lib/audio/render";
import type { PitchTempoSettings } from "@/lib/audio/pitch";
import type { EqSettings } from "@/lib/audio/graph";
import { getPreset } from "@/lib/audio/presets";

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

const DEFAULT_PITCH_TEMPO: PitchTempoSettings = {
  speed: 0.85,
  pitchSemitones: 0,
  preservePitch: false,
};
const DEFAULT_EQ: EqSettings = { low: 0, mid: 0, high: 0 };
const DEFAULT_WET = 0.6;
const DEFAULT_PRESET = "elve-den";

const STAGE_WEIGHTS = { pitch: 0.6, fx: 0.3, encode: 0.1 } as const;

export default function SlowedReverbTool() {
  const { dict } = useI18n();
  const t = dict.tools;

  const [track, setTrack] = useState<LoadedTrack | null>(null);
  const [pitchTempo, setPitchTempo] = useState<PitchTempoSettings>(DEFAULT_PITCH_TEMPO);
  const [eq, setEq] = useState<EqSettings>(DEFAULT_EQ);
  const [presetId, setPresetId] = useState(DEFAULT_PRESET);
  const [wet, setWet] = useState(DEFAULT_WET);
  const [volume, setVolume] = useState(0.8);
  const [playing, setPlaying] = useState(false);
  const [playbackFraction, setPlaybackFraction] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [rendering, setRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState<RenderProgress | null>(null);
  const [error, setError] = useState<string | null>(null);

  const engineRef = useRef<PreviewEngine | null>(null);
  const trackRef = useRef<LoadedTrack | null>(null);
  const settingsRef = useRef({ pitchTempo, eq, presetId, wet, volume });

  useEffect(() => {
    settingsRef.current = { pitchTempo, eq, presetId, wet, volume };
  }, [pitchTempo, eq, presetId, wet, volume]);

  useEffect(() => {
    engineRef.current = new PreviewEngine();
    engineRef.current.setOnEnded(() => setPlaying(false));
    engineRef.current.setOnProgress((f) => setPlaybackFraction(f));
    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  const handleFile = useCallback(async (file: File) => {
    setError(null);
    setLoading(true);
    try {
      const buffer = await decodeAudioFile(file);
      const loaded: LoadedTrack = {
        name: file.name,
        buffer,
        duration: buffer.duration,
      };
      trackRef.current = loaded;
      setTrack(loaded);
      setPlaying(false);
      setPlaybackFraction(0);

      const s = settingsRef.current;
      await engineRef.current?.load(
        buffer,
        s.pitchTempo,
        s.eq,
        { preset: getPreset(s.presetId), wet: s.wet },
        s.volume
      );
    } catch {
      setError(t.decodeError);
    } finally {
      setLoading(false);
    }
  }, [t.decodeError]);

  const handleError = useCallback((message: string) => setError(message), []);

  const handlePitchTempo = useCallback((v: PitchTempoSettings) => {
    setPitchTempo(v);
    engineRef.current?.setPitchTempo(v);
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
    engineRef.current?.seek(fraction);
    setPlaybackFraction(fraction);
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
      const blob = await renderToWav(
        current.buffer,
        {
          pitchTempo: s.pitchTempo,
          eq: s.eq,
          reverb: { preset: getPreset(s.presetId), wet: s.wet },
        },
        (p) => setRenderProgress(p)
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const base = current.name.replace(/\.[^.]+$/, "");
      a.href = url;
      a.download = `${base}-slowed-reverb.wav`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      setError(t.decodeError);
    } finally {
      setRendering(false);
      setRenderProgress(null);
    }
  }, [rendering, t.decodeError]);

  // Hitung progress keseluruhan berbobot per tahap
  const weightedProgress = renderProgress
    ? renderProgress.stage === "pitch"
      ? renderProgress.fraction * STAGE_WEIGHTS.pitch
      : renderProgress.stage === "fx"
        ? STAGE_WEIGHTS.pitch + renderProgress.fraction * STAGE_WEIGHTS.fx
        : STAGE_WEIGHTS.pitch + STAGE_WEIGHTS.fx + renderProgress.fraction * STAGE_WEIGHTS.encode
    : null;

  const stageLabel = renderProgress
    ? renderProgress.stage === "pitch"
      ? t.transport.stagePitch
      : renderProgress.stage === "fx"
        ? t.transport.stageFx
        : t.transport.stageEncode
    : undefined;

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
          disabled={loading || rendering}
        />
      </BlurFade>

      {loading && (
        <p className="text-center text-sm text-slate-500 dark:text-mist/70">
          {t.transport.rendering}
        </p>
      )}

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </p>
      )}

      {/* Track info + transport */}
      {track && (
        <BlurFade delay={0.1}>
          <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-line dark:bg-ink-900">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand dark:bg-brand-soft/10 dark:text-brand-soft">
                <FileAudio className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {track.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-mist/70">
                  {formatDuration(track.duration / pitchTempo.speed)}
                </p>
              </div>
            </div>

            <TransportBar
              playing={playing}
              onTogglePlay={handleTogglePlay}
              onDownload={handleDownload}
              rendering={rendering}
              renderProgress={weightedProgress}
              renderStageLabel={stageLabel}
              playbackFraction={playbackFraction}
              durationSec={track.duration / pitchTempo.speed}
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
              <PitchTempoControls value={pitchTempo} onChange={handlePitchTempo} />
            </div>
          </BlurFade>
          <BlurFade delay={0.2}>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-line dark:bg-ink-900">
              <ReverbControls
                presetId={presetId}
                wet={wet}
                onPresetChange={handlePreset}
                onWetChange={handleWet}
              />
            </div>
          </BlurFade>
          <BlurFade delay={0.25} className="sm:col-span-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-line dark:bg-ink-900">
              <EqControls eq={eq} onChange={handleEq} />
            </div>
          </BlurFade>
        </div>
      )}
    </div>
  );
}
