import { PitchShifter } from "soundtouchjs";
import { getAudioContext } from "./engine";
import {
  buildEffectChain,
  disconnectChain,
  updateEffectParams,
  type EffectChain,
  type EqSettings,
  type ReverbSettings,
} from "./graph";
import { pitchRatioFor, type PitchTempoSettings } from "./pitch";
import type { ReverbPreset } from "./presets";

// Preview engine: PitchShifter (SoundTouch via ScriptProcessorNode)
// → EQ → dry/wet reverb → destination.
// Play/pause = connect/disconnect node shifter ke input chain;
// ScriptProcessor hanya berjalan saat tersambung ke graph output.
// Setelah lagu habis, shifter harus di-rebuild (posisi source di akhir).

interface PlayEventDetail {
  timePlayed: number;
  formattedTimePlayed: string;
  percentagePlayed: number; // 0..100
}

const SHIFTER_BUFFER_SIZE = 2048;

export class PreviewEngine {
  private shifter: PitchShifter | null = null;
  private chain: EffectChain | null = null;
  private chainPresetId = "";
  private buffer: AudioBuffer | null = null;
  private playing = false;
  private ended = false;
  private onEnded: (() => void) | null = null;
  private onProgress: ((fraction: number) => void) | null = null;
  private eq: EqSettings = { low: 0, mid: 0, high: 0 };
  private wet = 0.6;
  private volume = 0.8;
  private pitchTempo: PitchTempoSettings = {
    speed: 0.85,
    pitchSemitones: 0,
    preservePitch: false,
  };

  get isPlaying(): boolean {
    return this.playing;
  }

  setOnEnded(cb: (() => void) | null) {
    this.onEnded = cb;
  }

  setOnProgress(cb: ((fraction: number) => void) | null) {
    this.onProgress = cb;
  }

  private applyPitchTempo(shifter: PitchShifter) {
    shifter.pitch = pitchRatioFor(this.pitchTempo);
    shifter.tempo = this.pitchTempo.speed;
  }

  private createShifter(): PitchShifter | null {
    if (!this.buffer) return null;
    const ctx = getAudioContext();
    const shifter = new PitchShifter(ctx, this.buffer, SHIFTER_BUFFER_SIZE, () => {
      this.playing = false;
      this.ended = true;
      this.onEnded?.();
    });
    this.applyPitchTempo(shifter);
    shifter.on("play", (detail) => {
      const d = detail as PlayEventDetail;
      this.onProgress?.(d.percentagePlayed / 100);
    });
    return shifter;
  }

  /** Bangun ulang PitchShifter dari buffer — wajib setelah lagu habis. */
  private rebuildShifter() {
    if (!this.shifter || !this.chain) return;
    try {
      this.shifter.disconnect();
      this.shifter.node.disconnect(this.chain.input);
    } catch {
      // noop
    }
    this.shifter = this.createShifter();
    this.ended = false;
    if (this.playing && this.shifter && this.chain) {
      this.shifter.node.connect(this.chain.input);
    }
  }

  async load(
    buffer: AudioBuffer,
    pitchTempo: PitchTempoSettings,
    eq: EqSettings,
    reverb: ReverbSettings,
    volume = 0.8
  ): Promise<void> {
    this.dispose();
    this.buffer = buffer;
    this.pitchTempo = pitchTempo;
    this.eq = eq;
    this.wet = reverb.wet;
    this.volume = volume;
    this.ended = false;

    this.shifter = this.createShifter();
    this.chain = await buildEffectChain(
      getAudioContext(),
      eq,
      reverb,
      volume
    );
    this.chainPresetId = reverb.preset.id;
    // Belum connect — menunggu play()
  }

  /** Update pitch/tempo secara live — SoundTouch menerapkan di chunk berikutnya. */
  setPitchTempo(s: PitchTempoSettings) {
    this.pitchTempo = s;
    if (this.shifter) this.applyPitchTempo(this.shifter);
  }

  setEq(eq: EqSettings) {
    this.eq = eq;
    if (this.chain) {
      updateEffectParams(this.chain, eq, this.wet, this.chain.preDelay.delayTime.value);
    }
  }

  setWet(wet: number) {
    this.wet = wet;
    if (this.chain) {
      updateEffectParams(this.chain, this.eq, wet, this.chain.preDelay.delayTime.value);
    }
  }

  /** Volume monitor preview saja — tidak mempengaruhi hasil export. */
  setVolume(volume: number) {
    this.volume = Math.min(1.5, Math.max(0, volume));
    if (this.chain) {
      const t = this.chain.masterGain.context.currentTime;
      this.chain.masterGain.gain.setTargetAtTime(this.volume, t, 0.02);
    }
  }

  /** Ganti preset reverb — rebuild chain (IR baru), transfer koneksi. */
  async setReverbPreset(preset: ReverbPreset) {
    if (!this.shifter || !this.chain || preset.id === this.chainPresetId) return;
    const wasPlaying = this.playing;
    const newChain = await buildEffectChain(
      getAudioContext(),
      this.eq,
      { preset, wet: this.wet },
      this.volume
    );
    if (wasPlaying) {
      try {
        this.shifter.node.disconnect(this.chain.input);
      } catch {
        // noop
      }
    }
    disconnectChain(this.chain);
    this.chain = newChain;
    this.chainPresetId = preset.id;
    if (wasPlaying && this.shifter) {
      this.shifter.node.connect(newChain.input);
    }
  }

  /** Lompat ke posisi tertentu — fraction 0..1 dari durasi input. */
  seek(fraction: number) {
    if (!this.shifter || !this.buffer) return;
    const f = Math.min(1, Math.max(0, fraction));
    if (this.ended) {
      // Shifter lama sudah di akhir — rebuild lalu set posisi.
      this.rebuildShifter();
    }
    if (!this.shifter) return;
    // Setter percentagePlayed menerima fraksi 0..1 (bukan 0..100).
    this.shifter.percentagePlayed = f;
  }

  play() {
    if (!this.shifter || !this.chain) return;
    // iOS/Safari mewajibkan AudioContext.resume() di dalam user gesture —
    // play() dipanggil dari click handler jadi context di-resume di sini.
    // Connect setelah resume settle agar tidak ada audio yang ter-drop.
    if (this.ended) {
      this.rebuildShifter();
    }
    if (!this.shifter || this.playing) return;
    void getAudioContext()
      .resume()
      .catch(() => undefined)
      .then(() => {
        if (this.shifter && this.chain && !this.playing) {
          this.shifter.node.connect(this.chain.input);
          this.playing = true;
        }
      });
  }

  pause() {
    if (!this.shifter || !this.chain || !this.playing) return;
    try {
      this.shifter.node.disconnect(this.chain.input);
    } catch {
      // noop
    }
    this.playing = false;
  }

  toggle(): boolean {
    if (!this.shifter || !this.chain) return this.playing;
    if (this.playing) {
      this.pause();
      return false;
    }
    // play() connect async setelah resume — return optimistis
    this.play();
    return true;
  }

  dispose() {
    if (this.shifter) {
      try {
        this.shifter.disconnect();
        if (this.chain) this.shifter.node.disconnect(this.chain.input);
      } catch {
        // noop
      }
      this.shifter = null;
    }
    if (this.chain) {
      disconnectChain(this.chain);
      this.chain = null;
      this.chainPresetId = "";
    }
    this.buffer = null;
    this.playing = false;
    this.ended = false;
  }
}
