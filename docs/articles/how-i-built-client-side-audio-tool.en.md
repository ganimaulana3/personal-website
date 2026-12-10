<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : how-i-built-client-side-audio-tool
  Title      : How I Built a 100% Client-Side Audio Tool
  Excerpt    : Behind Slowed + Reverb: Web Audio API, SoundTouch, generated impulse response, and offline rendering — all in the browser, no server.
  Category   : tutorial
  Tags       : web-audio, javascript, audio, tutorial
  Related    : relatedTool = "slowed-reverb"
  SEO title  : How I Built a 100% Client-Side Audio Tool (Web Audio API)
  SEO desc   : A technical deep dive behind Slowed + Reverb — audio decoding, SoundTouch pitch/tempo, convolver reverb, and offline WAV rendering. No uploads to a server.
-->

Making [Slowed + Reverb](/tools/slowed-reverb) look simple from the user's side: upload a song, move a few sliders, download the result. But behind that UI is a fairly complex audio pipeline — and it all runs in the visitor's browser, without a single byte being uploaded to a server.

This article is a technical note on how the tool was built, the architecture decisions I made, and the trade-offs required to protect user privacy.

## Why 100% Client-Side?

Two main reasons. First, **privacy**: music files are personal content. With local processing, files never leave the device — no storage, no logs, nothing that can leak. Second, **cost**: decoding + rendering audio is CPU-intensive. Done on a server, every request consumes resources and can get expensive. Modern browsers already ship a powerful enough Web Audio API for this job.

The consequence: everything has to fit in the user's memory, and large files have to be handled carefully.

## Decode & Playback

The entry point is simple: `decodeAudioData` turns MP3/WAV/AAC/OGG files into an `AudioBuffer` — a raw PCM representation in memory.

```
const audioBuffer = await decodeAudioData(ctx, arrayBuffer);
```

One gotcha I ran into: older Safari only supports `decodeAudioData` with callbacks, not Promises. The fix wraps it to support both.

For real-time preview, I use a singleton `AudioContext` and a regular `BufferSource`. Parameters like speed connect directly to `playbackRate`.

## The Essence of "Slowed": Pitch & Tempo

This is the most interesting part. The "slowed" effect users want is *not* just slowing audio down — the pitch drops too, creating that signature dreamy character. Technically that's actually easier: `playbackRate` changes tempo *and* pitch at once, linked like a slowed-down cassette tape.

But there are other needs: shifting pitch ±12 semitones and a "preserve pitch" mode (tempo changes, pitch stays). For that I use **SoundTouch** via the `soundtouchjs` library — a phase vocoder that can separate pitch from tempo.

SoundTouch's semantics are a bit tricky, so I abstracted them into a single ratio function:

```
function semitoneRatio(semitones) {
  return Math.pow(2, semitones / 12);
}

// preservePitch=false → pitchRatio = speed × semitone
// so pitch drops along with speed — that's "slowed"
function pitchRatioFor(settings) {
  const semi = semitoneRatio(settings.pitchSemitones);
  return settings.preservePitch ? semi : settings.speed * semi;
}
```

Because SoundTouch processes frame-by-frame, a 4-minute file needs thousands of iterations. Run synchronously, the UI freezes. The fix: process **in 8192-frame chunks**, and every 8 chunks `await setTimeout(0)` to yield to the event loop — the progress bar stays smooth and sliders stay responsive.

## Effect Chain: EQ + Reverb

The second part is a standard Web Audio node graph. The design is deliberately **reusable**: the same `buildEffectChain` function is used for preview (`AudioContext`) and export (`OfflineAudioContext`).

The chain structure:

```
source → EQ (3 chained filters) → [dry gain] ──→ master → destination
                                    → [preDelay → convolver → wet gain] ──↗
```

Three technical details here:

- **3-band EQ**: `lowshelf` at 200Hz, `peaking` at 1kHz (Q=0.9), and `highshelf` at 4kHz — each ±12dB.
- **Parallel dry/wet**: dry and wet run in parallel, not serial. Reverb doesn't "swallow" the original signal — wet only adds space.
- **In-place updates**: moving a slider calls `setTargetAtTime` (20ms transition) instead of rebuilding the graph — avoiding audio clicks/pops.

## Generated Impulse Response

Reverb in Web Audio is implemented with a `ConvolverNode` that needs an *impulse response* (IR) — a sample of "room ringing". Instead of asking users to upload IR files, I generate them procedurally:

1. Stereo white noise (decorrelated left/right)
2. Multiplied by exponential decay — the further back the tail, the quieter
3. Passed through a one-pole lowpass whose cutoff *drops* along the tail — simulating room material absorption (damping)
4. Normalized to a 0.9 peak so levels stay consistent across presets

The result is reverb presets that sound natural with zero external files. If a preset ever points to a real IR file in `/public`, the system automatically falls back to the generated IR when the file is missing — and generation results are cached per preset.

## From Preview to File: OfflineAudioContext

When the user clicks download, the preview can't be used — we need a full render. This is where `OfflineAudioContext` works: it renders audio as if it were playing, but without speaker output and without real-time constraints.

The export pipeline has three stages:

1. **Pitch/tempo** via SoundTouch (chunked, with progress)
2. **EQ + reverb** in `OfflineAudioContext` — the same chain as preview
3. **Manual WAV PCM 16-bit encoding** — the WAV header is written by hand into a `Float32Array`, then wrapped in a `Blob` for download

I chose WAV over MP3 because MP3 encoding needs an extra encoder; WAV PCM is good enough and lossless.

## Challenges & Trade-offs

A few things not visible in the UI:

- **Memory**: a 100MB file decoded to raw PCM can take hundreds of MB of RAM. That's why there's an upload size limit and warnings for long files.
- **Render duration**: a 5-minute song needs proportional render time — hence the per-stage progress indicator (pitch → fx → encode).
- **Compatibility**: modern `OfflineAudioContext`, `ConvolverNode`, and `decodeAudioData` are supported by all major browsers, but Safari still needs special handling.
- **Quality vs speed**: SoundTouch is the middle ground — better than plain `playbackRate` for preserve pitch, but not studio-grade. For a free in-browser tool, this trade-off is reasonable.

## Closing

This entire tool — uploader, preview, effect chain, generated reverb, even the WAV encoder — runs on a single page with no backend. No uploads, no queues, no per-render server cost.

If you're curious, try it yourself at [Slowed + Reverb](/tools/slowed-reverb) — upload your favorite song and feel the difference of a slowed effect processed entirely on your device.
