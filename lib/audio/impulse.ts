import { decodeAudioData } from "./engine";
import { getPreset, type ReverbPreset } from "./presets";

// Impulse response (IR) untuk ConvolverNode.
// Default: generate procedural — noise stereo dengan exponential decay
// + one-pole lowpass untuk damping. Jika preset punya irFile dan file
// tersedia di /public, file asli dipakai (fallback ke generated).

const irCache = new Map<string, Promise<AudioBuffer>>();

/**
 * Generate stereo impulse response:
 * white noise × exp(-t/decay) per channel (decorrelated),
 * pre-delay di awal berupa silence.
 */
export function generateImpulse(
  ctx: BaseAudioContext,
  preset: Pick<ReverbPreset, "decay" | "damping" | "preDelay">
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const preDelayFrames = Math.max(
    0,
    Math.round(preset.preDelay * sampleRate)
  );
  const tailFrames = Math.max(
    128,
    Math.round(preset.decay * sampleRate)
  );
  const length = preDelayFrames + tailFrames;

  const buffer = ctx.createBuffer(2, length, sampleRate);
  const left = buffer.getChannelData(0);
  const right = buffer.getChannelData(1);

  // Damping: one-pole lowpass, cutoff menurun seiring tail (mirip absorpsi
  // material ruangan). damping 0 → bright, 1 → very dark.
  const baseCutoff = 18000 * Math.pow(0.02, preset.damping); // Hz
  const dt = 1 / sampleRate;

  let lpL = 0;
  let lpR = 0;
  const decayRate = 6.9078 / (preset.decay * sampleRate); // -60dB di akhir decay

  for (let i = preDelayFrames; i < length; i++) {
    const env = Math.exp(-decayRate * (i - preDelayFrames));

    // Damping makin kuat mendekati akhir tail
    const progress = (i - preDelayFrames) / tailFrames;
    const cutoff = baseCutoff * Math.pow(0.3, progress);
    const a = dt / (1 / (2 * Math.PI * cutoff) + dt);

    lpL += a * ((Math.random() * 2 - 1) - lpL);
    lpR += a * ((Math.random() * 2 - 1) - lpR);

    const s = env;
    left[i] = lpL * s;
    right[i] = lpR * s;
  }

  normalizePeak(buffer);
  return buffer;
}

/** Normalisasi peak ke 0.9 agar wet level konsisten antar preset. */
function normalizePeak(buffer: AudioBuffer) {
  const left = buffer.getChannelData(0);
  const right = buffer.getChannelData(1);
  let peak = 0;
  for (let i = 0; i < buffer.length; i++) {
    const v = Math.max(Math.abs(left[i]), Math.abs(right[i]));
    if (v > peak) peak = v;
  }
  if (peak > 0) {
    const g = 0.9 / peak;
    for (let i = 0; i < buffer.length; i++) {
      left[i] *= g;
      right[i] *= g;
    }
  }
}

/**
 * Blend IR beberapa preset menjadi satu buffer: IR tiap komponen
 * (file atau generated, via getImpulse) dijumlahkan per-sample
 * dengan bobot, lalu dinormalisasi peak.
 */
async function generateMixedImpulse(
  ctx: BaseAudioContext,
  preset: ReverbPreset
): Promise<AudioBuffer> {
  const parts = (preset.mix ?? [])
    .map((m) => ({ preset: getPreset(m.presetId), weight: m.weight }))
    .filter((p) => p.preset.none !== true && !p.preset.mix);
  const irs = await Promise.all(parts.map((p) => getImpulse(ctx, p.preset)));
  const length = Math.max(...irs.map((b) => b.length), 128);
  const out = ctx.createBuffer(2, length, ctx.sampleRate);
  const outL = out.getChannelData(0);
  const outR = out.getChannelData(1);
  parts.forEach((p, idx) => {
    const buf = irs[idx];
    const l = buf.getChannelData(0);
    const r = buf.getChannelData(1);
    const n = Math.min(buf.length, length);
    for (let i = 0; i < n; i++) {
      outL[i] += l[i] * p.weight;
      outR[i] += r[i] * p.weight;
    }
  });
  normalizePeak(out);
  return out;
}

/** Load IR untuk preset: file eksternal jika ada, else generated. Cached. */
export function getImpulse(
  ctx: BaseAudioContext,
  preset: ReverbPreset
): Promise<AudioBuffer> {
  const cacheKey = preset.irFile ?? `gen:${preset.id}`;
  let cached = irCache.get(cacheKey);
  if (!cached) {
    cached = (async () => {
      if (preset.mix?.length) {
        return generateMixedImpulse(ctx, preset);
      }
      if (preset.irFile) {
        try {
          const res = await fetch(preset.irFile);
          if (res.ok) {
            const ab = await res.arrayBuffer();
            return await decodeAudioData(ctx, ab);
          }
        } catch {
          // fallback ke generated IR di bawah
        }
      }
      return generateImpulse(ctx, preset);
    })();
    irCache.set(cacheKey, cached);
  }
  return cached;
}
