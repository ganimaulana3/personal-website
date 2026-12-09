import { buildEffectChain, type EffectChain, type EqSettings, type ReverbSettings } from "./graph";
import { processPitchTempo, type PitchTempoSettings } from "./pitch";
import { encodeWavPcm16 } from "./wav";

export interface RenderSettings {
  pitchTempo: PitchTempoSettings;
  eq: EqSettings;
  reverb: ReverbSettings;
}

export interface RenderProgress {
  stage: "pitch" | "fx" | "encode";
  /** 0..1 */
  fraction: number;
}

/**
 * Render final secara offline:
 * 1. pitch/tempo via SoundTouch (chunked, dengan progress)
 * 2. effect chain (EQ + reverb) di OfflineAudioContext
 * 3. encode WAV PCM 16-bit
 */
export async function renderToWav(
  source: AudioBuffer,
  settings: RenderSettings,
  onProgress?: (p: RenderProgress) => void
): Promise<Blob> {
  // Tahap 1: pitch & tempo
  onProgress?.({ stage: "pitch", fraction: 0 });
  const processed = await processPitchTempo(
    source,
    settings.pitchTempo,
    (f) => onProgress?.({ stage: "pitch", fraction: f })
  );

  // Tahap 2: reverb + EQ via OfflineAudioContext
  onProgress?.({ stage: "fx", fraction: 0 });
  const sampleRate = processed.sampleRate;
  const offline = new OfflineAudioContext(
    2,
    Math.max(1, Math.ceil(processed.duration * sampleRate)),
    sampleRate
  );

  // buildEffectChain butuh getImpulse yang pakai decodeAudioData —
  // OfflineAudioContext adalah BaseAudioContext yang valid untuk itu.
  const chain = (await buildEffectChain(
    offline,
    settings.eq,
    settings.reverb
  )) as EffectChain;

  const src = offline.createBufferSource();
  src.buffer = processed;
  src.connect(chain.input);
  src.start(0);

  const rendered = await offline.startRendering();

  // Tahap 3: encode WAV
  onProgress?.({ stage: "encode", fraction: 0 });
  const channels: Float32Array[] = [];
  for (let c = 0; c < Math.min(2, rendered.numberOfChannels); c++) {
    channels.push(rendered.getChannelData(c));
  }
  const blob = encodeWavPcm16(channels, rendered.sampleRate);
  onProgress?.({ stage: "encode", fraction: 1 });
  return blob;
}
