// Generator kurva orbit 3D (Binaural HRTF) & proyeksi pan (Speaker StereoPanner).
// Mendukung dua motion mode:
// - Orbit: lingkaran periodik mulus
// - Drift: gerakan organik pada hemisphere atas (y > 0) berbasis seeded value noise
// Fase selalu di-sync terhadap waktu lagu (songTime) agar preview = export.

export type SpatialMode = "binaural" | "speaker";
export type OrbitDirection = "cw" | "ccw";
export type MotionMode = "orbit" | "drift";

export interface SpatialSettings {
  mode: SpatialMode;
  motion: MotionMode;
  /** Seed deterministik untuk mode Drift */
  seed: number;
  /** Detik per putaran penuh (Orbit) atau skala periode noise (Drift), 4..30 */
  period: number;
  direction: OrbitDirection;
  /** 0..1 — radius orbit/shell (Binaural) atau amplitudo pan (Speaker) */
  width: number;
  /** 0..1 — elevasi sumber suara di atas telinga (Binaural saja, y > 0) */
  height: number;
}

export interface OrbitPosition {
  x: number;
  y: number;
  z: number;
  /** Proyeksi pan stereo -1..1 untuk mode Speaker & visualizer */
  pan: number;
  /** Sudut azimuth dalam radian (0 = depan, +π/2 = kanan) */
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

export const DEFAULT_SEED = 1337;

export const DEFAULT_SPATIAL_SETTINGS: SpatialSettings = {
  mode: "binaural",
  motion: "orbit",
  seed: DEFAULT_SEED,
  period: 12,
  direction: "cw",
  width: 0.8,
  height: 0.25,
};

const MAX_ORBIT_RADIUS_M = 1.8;
const MAX_ELEVATION_M = 0.6;
const CURVE_SAMPLE_RATE_HZ = 60;

/** PRNG deterministik ringan (mulberry32). */
export function mulberry32(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashLattice(index: number, seed: number, channel: number): number {
  const mixed =
    (seed | 0) ^
    Math.imul(index | 0, 0x9e3779b1) ^
    Math.imul(channel | 0, 0x85ebca6b);
  return mulberry32(mixed)();
}

/** 1D smooth value noise dalam rentang [-1, 1]. */
function valueNoise1D(x: number, seed: number, channel: number): number {
  const i0 = Math.floor(x);
  const f = x - i0;
  const u = f * f * (3 - 2 * f);
  const v0 = hashLattice(i0, seed, channel);
  const v1 = hashLattice(i0 + 1, seed, channel);
  return (v0 + (v1 - v0) * u) * 2 - 1;
}

/**
 * Hitung posisi orbit melingkar periodik pada waktu lagu `t` (detik).
 * Koordinat Web Audio listener: forward = (0, 0, -1), up = (0, 1, 0).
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
 * Hitung posisi organik mode Drift pada shell 3D hemisphere atas (`y > 0`).
 * Menggunakan 2-oktaf value noise berbasis `seed` agar smooth & deterministik.
 */
export function driftPositionAt(
  t: number,
  period: number,
  seed: number,
  width: number,
  height: number
): OrbitPosition {
  const safePeriod = Math.max(1, period);
  const clampedWidth = Math.min(1, Math.max(0, width));
  const clampedHeight = Math.min(1, Math.max(0, height));

  // Kecepatan drift berbanding terbalik dengan period (4s = cepat, 30s = lambat)
  const u = (t / safePeriod) * 3;

  const azNoise =
    valueNoise1D(u, seed, 1) * 0.7 + valueNoise1D(u * 2.1, seed, 2) * 0.3;
  const elNoise =
    valueNoise1D(u * 0.85, seed, 3) * 0.7 +
    valueNoise1D(u * 1.9, seed, 4) * 0.3;
  const radNoise = valueNoise1D(u * 0.65, seed, 5);

  const theta = azNoise * Math.PI * 2.2;
  // Batasi elevasi di hemisphere atas (y > 0) agar suara tidak masuk ke bawah kepala
  const elevAngle =
    (0.12 + 0.88 * (elNoise * 0.5 + 0.5)) * (clampedHeight * Math.PI * 0.42);
  const radius = clampedWidth * MAX_ORBIT_RADIUS_M * (0.55 + 0.45 * (radNoise * 0.5 + 0.5));

  const horizR = radius * Math.cos(elevAngle);
  const x = horizR * Math.sin(theta);
  const z = -horizR * Math.cos(theta);
  const y = Math.max(0.05, radius * Math.sin(elevAngle) + clampedHeight * 0.15);
  const pan = Math.min(1, Math.max(-1, x / MAX_ORBIT_RADIUS_M));

  return { x, y, z, pan, theta };
}

export function spatialPositionAt(t: number, settings: SpatialSettings): OrbitPosition {
  if (settings.motion === "drift") {
    return driftPositionAt(
      t,
      settings.period,
      settings.seed,
      settings.width,
      settings.height
    );
  }
  return orbitPositionAt(
    t,
    settings.period,
    settings.direction,
    settings.width,
    settings.height
  );
}

/**
 * Bangun kurva Float32Array untuk `setValueCurveAtTime` sepanjang durasi lagu.
 * ~60 titik/detik cukup halus untuk orbit/drift 4–30s dan ringan di memori.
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
    const pos = spatialPositionAt(t, settings);
    x[i] = pos.x;
    y[i] = pos.y;
    z[i] = pos.z;
    pan[i] = pos.pan;
  }

  return { sampleRateHz, duration: safeDuration, x, y, z, pan };
}
