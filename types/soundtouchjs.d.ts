declare module "soundtouchjs" {
  export class FifoSampleBuffer {
    vector: Float32Array;
    frameCount: number;
    position: number;
    put(numFrames: number): void;
    putSamples(samples: Float32Array, position?: number, numFrames?: number): void;
    putBuffer(buffer: FifoSampleBuffer, position?: number, numFrames?: number): void;
    receive(numFrames?: number): void;
    receiveSamples(output: Float32Array, numFrames?: number): void;
    extract(output: Float32Array, position?: number, numFrames?: number): void;
    clear(): void;
  }

  export class SoundTouch {
    inputBuffer: FifoSampleBuffer;
    outputBuffer: FifoSampleBuffer;
    rate: number;
    tempo: number;
    pitch: number;
    pitchOctaves: number;
    pitchSemitones: number;
    rateChange: number;
    tempoChange: number;
    virtualPitch: number;
    virtualRate: number;
    virtualTempo: number;
    process(): void;
    clear(): void;
    clone(): SoundTouch;
  }

  export class PitchShifter {
    constructor(
      context: AudioContext,
      buffer: AudioBuffer,
      bufferSize?: number,
      onEnd?: () => void
    );
    node: ScriptProcessorNode;
    tempo: number;
    rate: number;
    pitch: number;
    pitchSemitones: number;
    timePlayed: number;
    sourcePosition: number;
    duration: number;
    sampleRate: number;
    percentagePlayed: number;
    connect(toNode: AudioNode): void;
    disconnect(): void;
    on(eventName: string, cb: (detail: unknown) => void): void;
    off(eventName?: string): void;
  }

  export class RateTransposer {
    inputBuffer: FifoSampleBuffer | null;
    outputBuffer: FifoSampleBuffer | null;
    rate: number;
    process(): void;
    clear(): void;
  }

  export class Stretch {
    inputBuffer: FifoSampleBuffer | null;
    outputBuffer: FifoSampleBuffer | null;
    tempo: number;
    process(): void;
    clear(): void;
  }

  export class SimpleFilter {
    constructor(source: unknown, soundtouch: SoundTouch, onEnd?: () => void);
    sourcePosition: number;
    onEnd(): void;
  }

  export class WebAudioBufferSource {
    constructor(buffer: AudioBuffer);
    buffer: AudioBuffer;
    position: number;
    extract(target: Float32Array, numFrames?: number, position?: number): number;
  }

  export function getWebAudioNode(
    context: AudioContext,
    filter: SimpleFilter,
    sourcePositionCallback?: (position: number) => void,
    bufferSize?: number
  ): ScriptProcessorNode;
}
