// Generator kurva orbit 3D (Binaural HRTF) & proyeksi pan (Speaker StereoPanner).
// Fase orbit selalu di-sync terhadap waktu lagu (songTime), bukan wall-clock,
// sehingga pause/seek/export menghasilkan posisi spasial yang identik.

export type SpatialMode = "binaural" | "speaker";
export type OrbitDirection = "cw" | "ccw";

export interface SpatialSettings {
  mode: SpatialMode;
  /** Detik per putaran penuh (4..30) */
  period: number;
  direction: OrbitDirection;
  /** 0..1 — radius orbit (Binaural) atau amplitudo pan (Speaker) */
  width: number;
  /** 0..1 — elevasi sumber suara di atas telinga (Binaural saja) */
  height: number;
}

export interface OrbitPosition {
  x: number;
  y: number;
  z: number;
  /** Proyeksi pan stereo -1..1 untuk mode Speaker & visualizer */
  pan: number;
  /** Sudut orbit dalam radian (0 = depan, +π/2 = kanan untuk cw) */
  theta: number;
}

export interface OrbitCurves {
  sampleRateHz: number;
  duration: number;
  x: Float32Array;
  y: Float32Array;
  z: Float32Array;
  pan: Float32Array;
}

export interface SpatialQuickPreset {
  id: "subtle" | "cinematic" | "tiktok";
  period: number;
  width: number;
  height: number;
  wet: number;
}

export const SPATIAL_QUICK_PRESETS: readonly SpatialQuickPreset[] = [
  { id: "subtle", period: 20, width: 0.4, height: 0.2, wet: 0.35 },
  { id: "cinematic", period: 12, width: 0.8, height: 0.3, wet: 0.5 },
  { id: "tiktok", period: 8, width: 1.0, height: 0.35, wet: 0.7 },
] as const;

export const DEFAULT_SPATIAL_SETTINGS: SpatialSettings = {
  mode: "binaural",
  period: 12,
  direction: "cw",
  width: 0.8,
  height: 0.25,
};

const MAX_ORBIT_RADIUS_M = 1.8;
const MAX_ELEVATION_M = 0.6;
const CURVE_SAMPLE_RATE_HZ = 60;

/**
 * Hitung posisi orbit 3D dan proyeksi pan stereo pada waktu lagu `t` (detik).
 * Koordinat Web Audio listener: forward = (0, 0, -1), up = (0, 1, 0),
 * sehingga +X = kanan, -X = kiri, -Z = depan, +Z = belakang.
 */
export function orbitPositionAt(
  t: number,
  period: number,
  direction: OrbitDirection,
  width: number,
  height: number
): OrbitPosition {
  const safePeriod = Math.max(1, period);
  const sign = direction === "cw" ? 1 : -1;
  const theta = (t / safePeriod) * 2 * Math.PI * sign;
  const clampedWidth = Math.min(1, Math.max(0, width));
  const clampedHeight = Math.min(1, Math.max(0, height));

  const radius = clampedWidth * MAX_ORBIT_RADIUS_M;
  const x = radius * Math.sin(theta);
  const z = -radius * Math.cos(theta);
  const y = clampedHeight * MAX_ELEVATION_M;
  const pan = clampedWidth * Math.sin(theta);

  return { x, y, z, pan, theta };
}

/**
 * Bangun kurva Float32Array untuk `setValueCurveAtTime` sepanjang durasi lagu.
 * ~60 titik/detik cukup halus untuk orbit 4–30s dan ringan di memori.
 */
export function buildOrbitCurves(
  duration: number,
  settings: SpatialSettings,
  sampleRateHz = CURVE_SAMPLE_RATE_HZ
): OrbitCurves {
  const safeDuration = Math.max(0.1, duration);
  const count = Math.max(2, Math.ceil(safeDuration * sampleRateHz) + 1);

  const x = new Float32Array(count);
  const y = new Float32Array(count);
  const z = new Float32Array(count);
  const pan = new Float32Array(count);

  const denom = count - 1;
  for (let i = 0; i < count; i++) {
    const t = (i / denom) * safeDuration;
    const pos = orbitPositionAt(
      t,
      settings.period,
      settings.direction,
      settings.width,
      settings.height
    );
    x[i] = pos.x;
    y[i] = pos.y;
    z[i] = pos.z;
    pan[i] = pos.pan;
  }

  return { sampleRateHz, duration: safeDuration, x, y, z, pan };
}
