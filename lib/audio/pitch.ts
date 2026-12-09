import { SoundTouch } from "soundtouchjs";
import { createBuffer } from "./engine";

// Pitch/tempo processing via SoundTouch (soundtouchjs).
//
// Semantik SoundTouch: _rate = virtualPitch (pitch factor),
// _tempo = virtualTempo / virtualPitch → durasi output = input / (pitch × _tempo)
//          = input / virtualTempo.
// Maka: virtualTempo = speed → durasi output = input / speed (0.85 = lebih
// panjang/lambat). virtualPitch = pitchRatio → pitch output = pitchRatio.
// Mode default (preservePitch=false) membuat pitchRatio = speed × semitone
// sehingga pitch ikut speed — esensi efek "slowed".

export interface PitchTempoSettings {
  /** 0.5 - 1.5 — faktor kecepatan; durasi output = input / speed */
  speed: number;
  /** -12..+12 — geseran pitch independen */
  pitchSemitones: number;
  /** true = tempo berubah tapi pitch tetap */
  preservePitch: boolean;
}

export function semitoneRatio(semitones: number): number {
  return Math.pow(2, semitones / 12);
}

export function pitchRatioFor(settings: PitchTempoSettings): number {
  const semi = semitoneRatio(settings.pitchSemitones);
  return settings.preservePitch ? semi : settings.speed * semi;
}

export function isNeutralPitchTempo(s: PitchTempoSettings): boolean {
  return (
    Math.abs(s.speed - 1) < 0.001 &&
    Math.abs(s.pitchSemitones) < 0.001 &&
    !s.preservePitch
  );
}

const CHUNK_FRAMES = 8192;
const DRAIN_FRAMES = 16384;
/** Maks iterasi flush setelah input habis — pengaman anti-loop tak berujung */
const MAX_FLUSH_ROUNDS = 20000;

/**
 * Proses AudioBuffer secara offline dengan SoundTouch.
// CPU-heavy — panggil dari konteks async dan tampilkan progress via onProgress.
 */
export async function processPitchTempo(
  source: AudioBuffer,
  settings: PitchTempoSettings,
  onProgress?: (fraction: number) => void
): Promise<AudioBuffer> {
  if (isNeutralPitchTempo(settings)) return source;

  const st = new SoundTouch();
  st.pitch = pitchRatioFor(settings);
  st.tempo = settings.speed;

  const channels = Math.min(2, source.numberOfChannels);
  const inFrames = source.length;
  const sampleRate = source.sampleRate;

  // Estimasi output ≈ input × speed; buffer longgar untuk tail SoundTouch
  const outFramesEst = Math.ceil(inFrames / settings.speed * 1.25) + 8192;
  const out = createBuffer(outFramesEst, channels, sampleRate);
  const outData = Array.from({ length: channels }, (_, c) =>
    out.getChannelData(c)
  );

  const interleaved = new Float32Array(CHUNK_FRAMES * 2);
  const drainBuf = new Float32Array(DRAIN_FRAMES * 2);

  let writePos = 0;
  let emptyRounds = 0;

  const drain = () => {
    while (st.outputBuffer.frameCount > 0) {
      const n = Math.min(DRAIN_FRAMES, st.outputBuffer.frameCount);
      st.outputBuffer.receiveSamples(drainBuf, n);
      for (let i = 0; i < n; i++) {
        for (let c = 0; c < channels; c++) {
          if (writePos + i < outFramesEst) {
            outData[c][writePos + i] = drainBuf[i * 2 + c];
          }
        }
      }
      writePos += n;
    }
  };

  for (let pos = 0; pos < inFrames; pos += CHUNK_FRAMES) {
    const n = Math.min(CHUNK_FRAMES, inFrames - pos);
    for (let c = 0; c < 2; c++) {
      const ch =
        c < channels ? source.getChannelData(c) : source.getChannelData(0);
      for (let i = 0; i < n; i++) {
        interleaved[i * 2 + c] = ch[pos + i];
      }
    }
    st.inputBuffer.putSamples(interleaved, 0, n);
    st.process();
    drain();
    onProgress?.(pos / inFrames);
    // Yield ke event loop tiap beberapa chunk agar UI tetap responsif
    if ((pos / CHUNK_FRAMES) % 8 === 7) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  // Flush tail: SoundTouch masih menyimpan overlap di buffer internal
  for (let i = 0; i < MAX_FLUSH_ROUNDS; i++) {
    st.process();
    const before = st.outputBuffer.frameCount;
    drain();
    if (before === 0) {
      emptyRounds++;
      if (emptyRounds >= 8) break;
    } else {
      emptyRounds = 0;
    }
    if ((i & 15) === 15) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  // Trim ke panjang sebenarnya
  const finalBuf = createBuffer(
    Math.min(writePos, outFramesEst),
    channels,
    sampleRate
  );
  for (let c = 0; c < channels; c++) {
    finalBuf.getChannelData(c).set(outData[c].subarray(0, writePos));
  }
  onProgress?.(1);
  return finalBuf;
}
