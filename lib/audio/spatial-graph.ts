import { getAudioContext } from "./engine";
import { getImpulse } from "./impulse";
import { processPitchTempo, type PitchTempoSettings } from "./pitch";
import type { EqSettings, ReverbSettings } from "./graph";
import {
  buildOrbitCurves,
  DEFAULT_SPATIAL_SETTINGS,
  type OrbitCurves,
  type SpatialMode,
  type SpatialSettings,
} from "./spatial";
import type { ReverbPreset } from "./presets";
import { encodeWavPcm16 } from "./wav";

// Chain 8D Audio:
// source → EQ → PannerNode(HRTF) / StereoPannerNode
//   → dryGain ──────────────────────→ masterGain → destination
//   → preDelay → Convolver → wetGain ──↗
//
// Reverb tap berada SETELAH panner agar ekor reverb ikut bergerak mengikuti sumber.

export interface SpatialChain {
  input: AudioNode;
  filters: { low: BiquadFilterNode; mid: BiquadFilterNode; high: BiquadFilterNode };
  mode: SpatialMode;
  panner: PannerNode | null;
  stereoPanner: StereoPannerNode | null;
  preDelay: DelayNode;
  convolver: ConvolverNode | null;
  wetGain: GainNode;
  dryGain: GainNode;
  masterGain: GainNode;
  isNoneReverb: boolean;
}

function configureListener(ctx: BaseAudioContext) {
  const listener = ctx.listener;
  if ("positionX" in listener && listener.positionX) {
    listener.positionX.value = 0;
    listener.positionY.value = 0;
    listener.positionZ.value = 0;
    listener.forwardX.value = 0;
    listener.forwardY.value = 0;
    listener.forwardZ.value = -1;
    listener.upX.value = 0;
    listener.upY.value = 1;
    listener.upZ.value = 0;
  } else {
    listener.setPosition(0, 0, 0);
    listener.setOrientation(0, 0, -1, 0, 1, 0);
  }
}

export async function buildSpatialChain(
  ctx: BaseAudioContext,
  eq: EqSettings,
  reverb: ReverbSettings,
  mode: SpatialMode,
  masterVolume = 1
): Promise<SpatialChain> {
  configureListener(ctx);

  const eqLow = ctx.createBiquadFilter();
  eqLow.type = "lowshelf";
  eqLow.frequency.value = 200;
  eqLow.gain.value = eq.low;

  const eqMid = ctx.createBiquadFilter();
  eqMid.type = "peaking";
  eqMid.frequency.value = 1000;
  eqMid.Q.value = 0.9;
  eqMid.gain.value = eq.mid;

  const eqHigh = ctx.createBiquadFilter();
  eqHigh.type = "highshelf";
  eqHigh.frequency.value = 4000;
  eqHigh.gain.value = eq.high;

  eqLow.connect(eqMid);
  eqMid.connect(eqHigh);

  let panner: PannerNode | null = null;
  let stereoPanner: StereoPannerNode | null = null;
  let spatialOut: AudioNode;

  if (mode === "binaural") {
    panner = ctx.createPanner();
    panner.panningModel = "HRTF";
    panner.distanceModel = "inverse";
    panner.refDistance = 1;
    // rolloffFactor = 0 menjaga loudness stabil saat radius orbit berubah (0..100%)
    panner.rolloffFactor = 0;
    eqHigh.connect(panner);
    spatialOut = panner;
  } else {
    stereoPanner = ctx.createStereoPanner();
    eqHigh.connect(stereoPanner);
    spatialOut = stereoPanner;
  }

  const dryGain = ctx.createGain();
  const wetGain = ctx.createGain();
  const masterGain = ctx.createGain();
  masterGain.gain.value = masterVolume;

  spatialOut.connect(dryGain);
  dryGain.connect(masterGain);

  const isNone = reverb.preset.none === true;
  const preDelay = ctx.createDelay(0.5);
  preDelay.delayTime.value = reverb.preset.preDelay;

  let convolver: ConvolverNode | null = null;
  if (!isNone) {
    convolver = ctx.createConvolver();
    convolver.buffer = await getImpulse(ctx, reverb.preset);
    spatialOut.connect(preDelay);
    preDelay.connect(convolver);
    convolver.connect(wetGain);
    wetGain.connect(masterGain);
  }
  masterGain.connect(ctx.destination);

  dryGain.gain.value = isNone ? 1 : 1 - reverb.wet * 0.5;
  wetGain.gain.value = isNone ? 0 : reverb.wet * 1.1;

  return {
    input: eqLow,
    filters: { low: eqLow, mid: eqMid, high: eqHigh },
    mode,
    panner,
    stereoPanner,
    preDelay,
    convolver,
    wetGain,
    dryGain,
    masterGain,
    isNoneReverb: isNone,
  };
}

export function disconnectSpatialChain(chain: SpatialChain) {
  const nodes: Array<AudioNode | null> = [
    chain.input,
    chain.filters.low,
    chain.filters.mid,
    chain.filters.high,
    chain.panner,
    chain.stereoPanner,
    chain.preDelay,
    chain.convolver,
    chain.wetGain,
    chain.dryGain,
    chain.masterGain,
  ];
  for (const n of nodes) {
    if (!n) continue;
    try {
      n.disconnect();
    } catch {
      // sudah terputus
    }
  }
}

export function updateSpatialEffectParams(
  chain: SpatialChain,
  eq: EqSettings,
  wet: number,
  preDelaySec: number
) {
  const t = chain.wetGain.context.currentTime;
  chain.filters.low.gain.setTargetAtTime(eq.low, t, 0.02);
  chain.filters.mid.gain.setTargetAtTime(eq.mid, t, 0.02);
  chain.filters.high.gain.setTargetAtTime(eq.high, t, 0.02);
  chain.preDelay.delayTime.setTargetAtTime(preDelaySec, t, 0.02);
  if (chain.isNoneReverb) {
    chain.dryGain.gain.setTargetAtTime(1, t, 0.02);
    chain.wetGain.gain.setTargetAtTime(0, t, 0.02);
    return;
  }
  chain.dryGain.gain.setTargetAtTime(1 - wet * 0.5, t, 0.02);
  chain.wetGain.gain.setTargetAtTime(wet * 1.1, t, 0.02);
}

function scheduleParamCurve(
  param: AudioParam,
  fullCurve: Float32Array,
  duration: number,
  startTime: number,
  songOffset: number
) {
  try {
    param.cancelScheduledValues(0);
  } catch {
    // noop
  }
  const remaining = duration - songOffset;
  if (remaining <= 0.02) {
    param.setValueAtTime(fullCurve[fullCurve.length - 1], startTime);
    return;
  }
  const ratio = Math.min(1, Math.max(0, songOffset / duration));
  const startIdx = Math.min(
    fullCurve.length - 2,
    Math.floor(ratio * (fullCurve.length - 1))
  );
  const slice = fullCurve.subarray(startIdx);
  if (slice.length < 2) {
    param.setValueAtTime(fullCurve[fullCurve.length - 1], startTime);
    return;
  }
  param.setValueCurveAtTime(slice, startTime, remaining);
}

export function scheduleOrbit(
  chain: SpatialChain,
  curves: OrbitCurves,
  startTime: number,
  songOffset = 0
) {
  if (chain.mode === "binaural" && chain.panner) {
    scheduleParamCurve(chain.panner.positionX, curves.x, curves.duration, startTime, songOffset);
    scheduleParamCurve(chain.panner.positionY, curves.y, curves.duration, startTime, songOffset);
    scheduleParamCurve(chain.panner.positionZ, curves.z, curves.duration, startTime, songOffset);
  } else if (chain.mode === "speaker" && chain.stereoPanner) {
    scheduleParamCurve(chain.stereoPanner.pan, curves.pan, curves.duration, startTime, songOffset);
  }
}

function cancelOrbitAutomation(chain: SpatialChain) {
  const params =
    chain.mode === "binaural" && chain.panner
      ? [chain.panner.positionX, chain.panner.positionY, chain.panner.positionZ]
      : chain.stereoPanner
        ? [chain.stereoPanner.pan]
        : [];
  for (const p of params) {
    try {
      p.cancelScheduledValues(0);
    } catch {
      // noop
    }
  }
}

export class SpatialPreviewEngine {
  private source: AudioBufferSourceNode | null = null;
  private chain: SpatialChain | null = null;
  private chainPresetId = "";
  private buffer: AudioBuffer | null = null;
  private curves: OrbitCurves | null = null;

  private playing = false;
  private startedAt = 0;
  private pausedAt = 0;
  private playToken = 0;

  private eq: EqSettings = { low: 0, mid: 0, high: 0 };
  private wet = 0.5;
  private volume = 0.8;
  private spatial: SpatialSettings = { ...DEFAULT_SPATIAL_SETTINGS };

  private onEnded: (() => void) | null = null;

  get isPlaying(): boolean {
    return this.playing;
  }

  getCurrentTime(): number {
    if (!this.buffer) return 0;
    if (!this.playing) return this.pausedAt;
    const elapsed = getAudioContext().currentTime - this.startedAt;
    return Math.min(this.buffer.duration, Math.max(0, this.pausedAt + elapsed));
  }

  setOnEnded(cb: (() => void) | null) {
    this.onEnded = cb;
  }

  async load(
    buffer: AudioBuffer,
    spatial: SpatialSettings,
    eq: EqSettings,
    reverb: ReverbSettings,
    volume = 0.8
  ): Promise<void> {
    this.dispose();
    this.buffer = buffer;
    this.spatial = spatial;
    this.eq = eq;
    this.wet = reverb.wet;
    this.volume = volume;
    this.pausedAt = 0;
    this.curves = buildOrbitCurves(buffer.duration, spatial);
    this.chain = await buildSpatialChain(
      getAudioContext(),
      eq,
      reverb,
      spatial.mode,
      volume
    );
    this.chainPresetId = reverb.preset.id;
  }

  private stopSource() {
    this.playToken++;
    if (this.source) {
      this.source.onended = null;
      try {
        this.source.stop();
      } catch {
        // sudah berhenti
      }
      try {
        this.source.disconnect();
      } catch {
        // noop
      }
      this.source = null;
    }
    if (this.chain) {
      cancelOrbitAutomation(this.chain);
    }
  }

  private startFrom(offset: number) {
    if (!this.buffer || !this.chain || !this.curves) return;
    const ctx = getAudioContext();
    const clamped = Math.min(this.buffer.duration, Math.max(0, offset));
    const src = ctx.createBufferSource();
    src.buffer = this.buffer;
    src.connect(this.chain.input);

    const token = ++this.playToken;
    src.onended = () => {
      if (token !== this.playToken) return;
      this.playing = false;
      this.pausedAt = 0;
      this.source = null;
      this.onEnded?.();
    };

    const startTime = ctx.currentTime;
    scheduleOrbit(this.chain, this.curves, startTime, clamped);
    src.start(startTime, clamped);

    this.source = src;
    this.startedAt = startTime;
    this.pausedAt = clamped;
    this.playing = true;
  }

  play() {
    if (!this.buffer || !this.chain || this.playing) return;
    const offset = this.pausedAt >= this.buffer.duration - 0.05 ? 0 : this.pausedAt;
    const token = ++this.playToken;
    void getAudioContext()
      .resume()
      .catch(() => undefined)
      .then(() => {
        if (token !== this.playToken || this.playing) return;
        this.startFrom(offset);
      });
  }

  pause() {
    if (!this.playing) return;
    this.pausedAt = this.getCurrentTime();
    this.playing = false;
    this.stopSource();
  }

  toggle(): boolean {
    if (!this.buffer || !this.chain) return this.playing;
    if (this.playing) {
      this.pause();
      return false;
    }
    this.play();
    return true;
  }

  seek(fraction: number) {
    if (!this.buffer) return;
    const target = Math.min(1, Math.max(0, fraction)) * this.buffer.duration;
    const wasPlaying = this.playing;
    this.stopSource();
    this.pausedAt = target;
    if (wasPlaying) {
      this.startFrom(target);
    }
  }

  private async rebuildChain(preset: ReverbPreset, mode: SpatialMode) {
    if (!this.chain) return;
    const wasPlaying = this.playing;
    const currentPos = this.getCurrentTime();
    if (wasPlaying) {
      this.stopSource();
      this.playing = false;
    }
    const oldChain = this.chain;
    const newChain = await buildSpatialChain(
      getAudioContext(),
      this.eq,
      { preset, wet: this.wet },
      mode,
      this.volume
    );
    disconnectSpatialChain(oldChain);
    this.chain = newChain;
    this.chainPresetId = preset.id;
    this.pausedAt = currentPos;
    if (wasPlaying) {
      this.startFrom(currentPos);
    }
  }

  async setSpatial(next: SpatialSettings, preset: ReverbPreset) {
    const modeChanged = next.mode !== this.spatial.mode;
    this.spatial = next;
    if (!this.buffer) return;
    this.curves = buildOrbitCurves(this.buffer.duration, next);

    if (modeChanged && this.chain) {
      await this.rebuildChain(preset, next.mode);
      return;
    }

    if (this.playing && this.chain && this.curves) {
      const ctx = getAudioContext();
      scheduleOrbit(this.chain, this.curves, ctx.currentTime, this.getCurrentTime());
    }
  }

  setEq(eq: EqSettings) {
    this.eq = eq;
    if (this.chain) {
      updateSpatialEffectParams(
        this.chain,
        eq,
        this.wet,
        this.chain.preDelay.delayTime.value
      );
    }
  }

  setWet(wet: number) {
    this.wet = wet;
    if (this.chain) {
      updateSpatialEffectParams(
        this.chain,
        this.eq,
        wet,
        this.chain.preDelay.delayTime.value
      );
    }
  }

  setVolume(volume: number) {
    this.volume = Math.min(1.5, Math.max(0, volume));
    if (this.chain) {
      const t = this.chain.masterGain.context.currentTime;
      this.chain.masterGain.gain.setTargetAtTime(this.volume, t, 0.02);
    }
  }

  async setReverbPreset(preset: ReverbPreset) {
    if (!this.chain || preset.id === this.chainPresetId) return;
    await this.rebuildChain(preset, this.spatial.mode);
  }

  dispose() {
    this.stopSource();
    if (this.chain) {
      disconnectSpatialChain(this.chain);
      this.chain = null;
      this.chainPresetId = "";
    }
    this.buffer = null;
    this.curves = null;
    this.playing = false;
    this.pausedAt = 0;
    this.startedAt = 0;
  }
}

export interface SpatialRenderSettings {
  spatial: SpatialSettings;
  eq: EqSettings;
  reverb: ReverbSettings;
  pitchTempo: PitchTempoSettings;
}

export interface SpatialRenderProgress {
  stage: "pitch" | "fx" | "encode";
  /** 0..1 */
  fraction: number;
}

/**
 * Render offline ke WAV PCM 16-bit menggunakan OfflineAudioContext 2 channel (stereo/binaural).
 */
export async function renderSpatialToWav(
  source: AudioBuffer,
  settings: SpatialRenderSettings,
  onProgress?: (p: SpatialRenderProgress) => void
): Promise<Blob> {
  // Tahap 1: pitch & tempo — orbit curves dibangun pada durasi hasil
  // proses agar sinkron dengan output (preview melakukan hal yang sama).
  onProgress?.({ stage: "pitch", fraction: 0 });
  const processed = await processPitchTempo(
    source,
    settings.pitchTempo,
    (f) => onProgress?.({ stage: "pitch", fraction: f })
  );

  // Tahap 2: spatial + EQ + reverb via OfflineAudioContext
  onProgress?.({ stage: "fx", fraction: 0 });
  const sampleRate = processed.sampleRate;
  const offline = new OfflineAudioContext(
    2,
    Math.max(1, Math.ceil(processed.duration * sampleRate)),
    sampleRate
  );

  const chain = await buildSpatialChain(
    offline,
    settings.eq,
    settings.reverb,
    settings.spatial.mode
  );
  const curves = buildOrbitCurves(processed.duration, settings.spatial);

  const src = offline.createBufferSource();
  src.buffer = processed;
  src.connect(chain.input);
  scheduleOrbit(chain, curves, 0, 0);
  src.start(0);

  const rendered = await offline.startRendering();
  onProgress?.({ stage: "fx", fraction: 1 });

  onProgress?.({ stage: "encode", fraction: 0 });
  const channels: Float32Array[] = [];
  for (let c = 0; c < Math.min(2, rendered.numberOfChannels); c++) {
    channels.push(rendered.getChannelData(c));
  }
  const blob = encodeWavPcm16(channels, rendered.sampleRate);
  onProgress?.({ stage: "encode", fraction: 1 });
  return blob;
}
