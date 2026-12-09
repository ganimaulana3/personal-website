// Singleton AudioContext + decode helper.
// AudioContext hanya boleh di-init/resume di dalam user gesture,
// jadi semua pemanggilan dilakukan dari event handler (upload/play).

let sharedCtx: AudioContext | null = null;

export function getAudioContext(): AudioContext {
  if (!sharedCtx) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) throw new Error("Web Audio API tidak didukung browser ini.");
    sharedCtx = new Ctor();
  }
  if (sharedCtx.state === "suspended") {
    void sharedCtx.resume();
  }
  return sharedCtx;
}

export function decodeAudioData(
  ctx: BaseAudioContext,
  data: ArrayBuffer
): Promise<AudioBuffer> {
  // Safari lama hanya mendukung callback-style decodeAudioData
  return new Promise((resolve, reject) => {
    const result = ctx.decodeAudioData(data, resolve, reject);
    if (result && typeof result.then === "function") {
      result.then(resolve, reject);
    }
  });
}

export async function decodeAudioFile(file: File): Promise<AudioBuffer> {
  const ctx = getAudioContext();
  const ab = await file.arrayBuffer();
  return decodeAudioData(ctx, ab);
}

export function createBuffer(
  length: number,
  numberOfChannels: number,
  sampleRate: number
): AudioBuffer {
  try {
    return new AudioBuffer({ length, numberOfChannels, sampleRate });
  } catch {
    const ctx = new OfflineAudioContext(numberOfChannels, 1, sampleRate);
    return ctx.createBuffer(numberOfChannels, length, sampleRate);
  }
}
