"use client";

import { Headphones, Speaker } from "lucide-react";
import { spatialPositionAt, type SpatialSettings } from "@/lib/audio/spatial";
import { useI18n } from "@/components/global/I18nProvider";

interface Props {
  currentTime: number;
  spatial: SpatialSettings;
  playing: boolean;
}

const CENTER = 72;
const MAX_R = 52;
const MAX_ORBIT_RADIUS_M = 1.8;
const TRAIL_STEPS = 6;

function projectToSvg(
  t: number,
  spatial: SpatialSettings
): { x: number; y: number } {
  const pos = spatialPositionAt(t, spatial);
  if (spatial.mode === "speaker") {
    return { x: CENTER + pos.pan * MAX_R, y: CENTER };
  }
  return {
    x: CENTER + (pos.x / MAX_ORBIT_RADIUS_M) * MAX_R,
    y: CENTER + (pos.z / MAX_ORBIT_RADIUS_M) * MAX_R,
  };
}

export default function OrbitVisualizer({ currentTime, spatial, playing }: Props) {
  const { dict } = useI18n();
  const t = dict.tools8d.visualizer;

  const ringRadius = Math.max(8, spatial.width * MAX_R);
  const dot = projectToSvg(currentTime, spatial);

  const trailPoints =
    spatial.motion === "drift"
      ? Array.from({ length: TRAIL_STEPS }, (_, idx) => {
          const sampleT = Math.max(0, currentTime - (idx + 1) * 0.16);
          return {
            ...projectToSvg(sampleT, spatial),
            opacity: 0.35 * (1 - idx / TRAIL_STEPS),
            r: 4 - idx * 0.4,
          };
        })
      : [];

  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-line/70 dark:bg-ink-950/50">
      <svg
        viewBox="0 0 144 144"
        className="h-36 w-36 overflow-visible"
        role="img"
        aria-label={t.ariaLabel}
      >
        {/* Guide crosshairs */}
        <line
          x1={CENTER}
          y1={12}
          x2={CENTER}
          y2={132}
          className="stroke-slate-200 dark:stroke-line/60"
          strokeWidth={1}
          strokeDasharray="3 3"
        />
        <line
          x1={12}
          y1={CENTER}
          x2={132}
          y2={CENTER}
          className="stroke-slate-200 dark:stroke-line/60"
          strokeWidth={1}
          strokeDasharray="3 3"
        />

        {/* Orbit path / Drift boundary */}
        {spatial.mode === "binaural" ? (
          <circle
            cx={CENTER}
            cy={CENTER}
            r={ringRadius}
            fill="none"
            className="stroke-slate-300 dark:stroke-slate-700"
            strokeWidth={1.5}
            strokeDasharray={spatial.motion === "drift" ? "4 4" : undefined}
          />
        ) : (
          <line
            x1={CENTER - ringRadius}
            y1={CENTER}
            x2={CENTER + ringRadius}
            y2={CENTER}
            className="stroke-slate-300 dark:stroke-slate-700"
            strokeWidth={2}
            strokeLinecap="round"
          />
        )}

        {/* Listener center */}
        <circle
          cx={CENTER}
          cy={CENTER}
          r={14}
          className="fill-white stroke-slate-300 dark:fill-ink-900 dark:stroke-slate-700"
          strokeWidth={1.5}
        />

        {/* L / R labels */}
        <text
          x={6}
          y={CENTER + 3}
          className="fill-slate-400 text-[9px] font-semibold dark:fill-mist/50"
        >
          L
        </text>
        <text
          x={132}
          y={CENTER + 3}
          className="fill-slate-400 text-[9px] font-semibold dark:fill-mist/50"
        >
          R
        </text>

        {/* Drift trail */}
        {trailPoints.map((pt, i) => (
          <circle
            key={i}
            cx={pt.x}
            cy={pt.y}
            r={pt.r}
            opacity={pt.opacity}
            className="fill-brand dark:fill-brand-soft"
          />
        ))}

        {/* Orbiting sound source */}
        {playing && (
          <circle
            cx={dot.x}
            cy={dot.y}
            r={11}
            className="fill-brand/20 dark:fill-brand-soft/20"
          />
        )}
        <circle
          cx={dot.x}
          cy={dot.y}
          r={6}
          className="fill-brand stroke-white dark:fill-brand-soft dark:stroke-ink-900"
          strokeWidth={2}
        />
      </svg>

      <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-mist/70">
        {spatial.mode === "binaural" ? (
          <Headphones className="h-3.5 w-3.5 text-brand dark:text-brand-soft" />
        ) : (
          <Speaker className="h-3.5 w-3.5 text-brand dark:text-brand-soft" />
        )}
        <span>
          {spatial.mode === "binaural" ? t.binauralLabel : t.speakerLabel}
        </span>
      </div>
    </div>
  );
}
