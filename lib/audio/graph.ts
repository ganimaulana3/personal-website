import { getImpulse } from "./impulse";
import type { ReverbPreset } from "./presets";

export interface EqSettings {
  low: number; // dB -12..12 (lowshelf 200Hz)
  mid: number; // dB -12..12 (peaking 1kHz)
  high: number; // dB -12..12 (highshelf 4kHz)
}

export interface ReverbSettings {
  preset: ReverbPreset;
  /** 0..1 — level bus reverb */
  wet: number;
}

export interface EffectChain {
  /** Node untuk disambungkan ke source audio */
  input: AudioNode;
  filters: { low: BiquadFilterNode; mid: BiquadFilterNode; high: BiquadFilterNode };
  preDelay: DelayNode;
  convolver: ConvolverNode;
  wetGain: GainNode;
  dryGain: GainNode;
}

// Bangun chain: source → EQ → [dry → destination] + [preDelay → convolver → wet → destination]
// Dipakai bersama oleh preview (AudioContext) dan export (OfflineAudioContext).
export async function buildEffectChain(
  ctx: BaseAudioContext,
  eq: EqSettings,
  reverb: ReverbSettings
): Promise<EffectChain> {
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

  const dryGain = ctx.createGain();
  const wetGain = ctx.createGain();

  // Parallel send/return — dry tetap utuh, wet menambah ruang
  eqHigh.connect(dryGain);
  dryGain.connect(ctx.destination);

  const preDelay = ctx.createDelay(0.5);
  preDelay.delayTime.value = reverb.preset.preDelay;

  const convolver = ctx.createConvolver();
  convolver.buffer = await getImpulse(ctx, reverb.preset);

  eqHigh.connect(preDelay);
  preDelay.connect(convolver);
  convolver.connect(wetGain);
  wetGain.connect(ctx.destination);

  dryGain.gain.value = 1 - reverb.wet * 0.5;
  wetGain.gain.value = reverb.wet * 1.1;

  return {
    input: eqLow,
    filters: { low: eqLow, mid: eqMid, high: eqHigh },
    preDelay,
    convolver,
    wetGain,
    dryGain,
  };
}

/** Putus semua koneksi node chain — dipakai saat rebuild preset. */
export function disconnectChain(chain: EffectChain) {
  const nodes: AudioNode[] = [
    chain.input,
    chain.filters.low,
    chain.filters.mid,
    chain.filters.high,
    chain.preDelay,
    chain.convolver,
    chain.wetGain,
    chain.dryGain,
  ];
  for (const n of nodes) {
    try {
      n.disconnect();
    } catch {
      // sudah tidak tersambung
    }
  }
}

/** Update parameter chain secara in-place (hindari rebuild + click/pop). */
export function updateEffectParams(
  chain: EffectChain,
  eq: EqSettings,
  wet: number,
  preDelaySec: number
) {
  const t = chain.wetGain.context.currentTime;
  chain.filters.low.gain.setTargetAtTime(eq.low, t, 0.02);
  chain.filters.mid.gain.setTargetAtTime(eq.mid, t, 0.02);
  chain.filters.high.gain.setTargetAtTime(eq.high, t, 0.02);
  chain.dryGain.gain.setTargetAtTime(1 - wet * 0.5, t, 0.02);
  chain.wetGain.gain.setTargetAtTime(wet * 1.1, t, 0.02);
  chain.preDelay.delayTime.setTargetAtTime(preDelaySec, t, 0.02);
}
