import { createBuffer } from "./engine";
import { encodeWavPcm16 } from "./wav";

export const MIN_REGION_SEC = 0.05;

/**
 * Ambil sub-buffer [startSec, endSec) dari AudioBuffer.
 * Presisi sample-level: frame dibulatkan ke bawah/atas.
 */
export function sliceBuffer(
  buffer: AudioBuffer,
  startSec: number,
  endSec: number
): AudioBuffer {
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const startFrame = Math.max(0, Math.min(length, Math.floor(startSec * sampleRate)));
  const endFrame = Math.max(
    startFrame,
    Math.min(length, Math.ceil(endSec * sampleRate))
  );
  const frames = endFrame - startFrame;

  const out = createBuffer(frames, buffer.numberOfChannels, sampleRate);
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    out.getChannelData(c).set(
      buffer.getChannelData(c).subarray(startFrame, endFrame)
    );
  }
  return out;
}

/** Encode hasil slice langsung menjadi Blob WAV PCM 16-bit stereo. */
export function sliceToWavBlob(
  buffer: AudioBuffer,
  startSec: number,
  endSec: number
): Blob {
  const sliced = sliceBuffer(buffer, startSec, endSec);
  const channels: Float32Array[] = [];
  for (let c = 0; c < Math.min(2, sliced.numberOfChannels); c++) {
    channels.push(sliced.getChannelData(c));
  }
  return encodeWavPcm16(channels, sliced.sampleRate);
}

export interface WaveformPeaks {
  /** min value per bucket (semua channel digabung) */
  min: Float32Array;
  /** max value per bucket */
  max: Float32Array;
  /** jumlah sample per bucket */
  bucketSize: number;
  sampleRate: number;
  duration: number;
}

/**
 * Precompute min/max peaks per bucket untuk render waveform.
 * Bucket ≈ 256 bucket/detik → cukup rapat untuk zoom tinggi,
 * cukup kasar untuk lagu panjang tanpa berat memori.
 */
export function computePeaks(buffer: AudioBuffer): WaveformPeaks {
  const bucketSize = Math.max(1, Math.floor(buffer.sampleRate / 256));
  const bucketCount = Math.ceil(buffer.length / bucketSize);
  const min = new Float32Array(bucketCount).fill(1);
  const max = new Float32Array(bucketCount).fill(-1);

  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const data = buffer.getChannelData(c);
    for (let i = 0; i < data.length; i++) {
      const b = (i / bucketSize) | 0;
      const v = data[i];
      if (v < min[b]) min[b] = v;
      if (v > max[b]) max[b] = v;
    }
  }

  // Bucket terakhir bisa kosong bila length pas kelipatan bucketSize
  for (let b = 0; b < bucketCount; b++) {
    if (min[b] === 1 && max[b] === -1) {
      min[b] = 0;
      max[b] = 0;
    }
  }

  return {
    min,
    max,
    bucketSize,
    sampleRate: buffer.sampleRate,
    duration: buffer.duration,
  };
}

/** format detik → "m:ss.mmm" untuk input waktu presisi */
export function formatTimecode(sec: number): string {
  const clamped = Math.max(0, sec);
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  const whole = Math.floor(s);
  const ms = Math.round((s - whole) * 1000);
  const pad = (n: number, w = 2) => n.toString().padStart(w, "0");
  return `${m}:${pad(whole)}.${pad(ms, 3)}`;
}

/** parse "m:ss(.mmm)?" / "mm:ss.mmm" → detik; null bila invalid */
export function parseTimecode(input: string): number | null {
  const match = input.trim().match(/^(?:(\d+):)?(\d{1,2})(?:[.,](\d{1,3}))?$/);
  if (!match) return null;
  const minutes = match[1] ? parseInt(match[1], 10) : 0;
  const seconds = parseInt(match[2], 10);
  const frac = match[3] ? parseInt(match[3].padEnd(3, "0"), 10) / 1000 : 0;
  if (seconds >= 60 && !match[1]) return null;
  return minutes * 60 + seconds + frac;
}

export function clampSelection(
  start: number,
  end: number,
  duration: number
): { start: number; end: number } {
  const dur = Math.max(0, duration);
  let s = Math.max(0, Math.min(dur, start));
  let e = Math.max(0, Math.min(dur, end));
  if (e - s < MIN_REGION_SEC) {
    if (s + MIN_REGION_SEC <= dur) e = s + MIN_REGION_SEC;
    else s = Math.max(0, e - MIN_REGION_SEC);
  }
  return { start: s, end: e };
}
