<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : slowed-reverb-preview-equals-export
  Title      : Why the Slowed + Reverb Preview Matches Your Download Exactly
  Excerpt    : Slowed + Reverb renders pitch/tempo with SoundTouch, FX with OfflineAudioContext, then encodes WAV — one settings object, zero drift between what you hear and what you get.
  Category   : tutorial
  Tags       : web-audio, javascript, audio, soundtouch, offline-rendering, tutorial
  Related    : relatedTool = "slowed-reverb"; relatedProjectSlug opsional
  SEO title  : Why Slowed + Reverb Preview = Export (Render Pipeline Explained)
  SEO desc   : How the Slowed + Reverb tool keeps preview and export identical — SoundTouch pitch, shared Web Audio chain, OfflineAudioContext render, and WAV encoding.
-->

In [Slowed + Reverb](/tools/slowed-reverb), the audio you hear while dragging sliders is bit-for-bit what lands in your downloaded `.wav`. That sounds obvious — but it's actually hard to achieve, because the preview and the export run through **two completely different code paths**. This article explains how the tool keeps them identical.

## The Core Problem: Pitch Isn't a Web Audio Node

The effect chain (EQ → dry/wet reverb → master) is plain Web Audio API — it can run identically in `AudioContext` and `OfflineAudioContext`. But the heart of "slowed" — pitch shift + tempo change — has no native Web Audio node. You can't do it with `playbackRate` (that changes pitch *and* speed together, the opposite of what we want) or with `detune` alone.

So the tool uses **SoundTouch** — an open-source time-stretch/pitch-shift library (`soundtouchjs`). SoundTouch is pure CPU DSP: it doesn't know anything about `AudioContext` or speakers. It just transforms sample buffers.

That creates the interesting architectural question: how do you run SoundTouch in real time for preview *and* offline for export, without the two sounding different?

## One Algorithm, Two Drivers

SoundTouch itself is shared — the same `SoundTouch`/`PitchShifter` classes from `soundtouchjs`. What differs is the driver around it:

```
Preview: PitchShifter streams 2048-frame chunks through a ScriptProcessorNode
         → output feeds the live effect chain → speakers

Export : processPitchTempo() feeds the whole buffer in 8192-frame chunks,
         draining SoundTouch's internal buffer until empty → new AudioBuffer
```

Both paths compute the same two numbers:

```ts
st.pitch = pitchRatioFor(settings); // speed × 2^(semitones/12) — or just semitone if preservePitch
st.tempo = settings.speed;          // output duration = input / speed
```

`pitchRatioFor` lives in one place (`lib/audio/pitch.ts`) and is used by **both** the preview shifter and the offline renderer. When `preservePitch` is off — the default for the slowed sound — pitch ratio equals `speed × semitone ratio`, which is exactly why slowing down also drops the pitch. That behavior is a setting, not an accident, and both paths honor it identically.

## After Pitch: One Chain, Two Contexts

Once pitch/tempo is done, preview and export converge on the **same** effect chain builder:

```ts
buildEffectChain(ctx: BaseAudioContext, eq, reverb, masterVolume)
```

Typed against `BaseAudioContext`, so `AudioContext` (preview) and `OfflineAudioContext` (export) build the identical topology:

```
source → EQ (lowshelf 200Hz / peaking 1kHz / highshelf 4kHz)
       → dry gain ──────────────────────────┐
       → preDelay → ConvolverNode → wet gain ─┤→ masterGain → destination
```

This is the pattern from our earlier article on [why preview equals export](/articles/why-preview-equals-export) — one builder, two contexts, no duplicated logic.

## The Export Pipeline, Stage by Stage

`renderToWav()` (`lib/audio/render.ts`) runs three stages, and the progress bar you see is weighted to match them (60% pitch / 30% FX / 10% encode):

**Stage 1 — pitch/tempo (`processPitchTempo`).** SoundTouch processes the buffer in 8,192-frame chunks, yielding to the event loop every few chunks so the UI stays responsive. After input is exhausted, it flushes SoundTouch's internal overlap buffer — that's where the reverb-free tail of the pitch-shifted audio lives — then trims to the exact output length.

**Stage 2 — FX (`OfflineAudioContext`).** A new `OfflineAudioContext` is created at the processed buffer's duration and sample rate. `buildEffectChain` is called on it — `getImpulse` decodes/generates the preset's impulse response *inside the offline context*. The buffer source plays through, `startRendering()` resolves with the rendered `AudioBuffer`. Because it's offline, there's no real-time constraint: a 4-minute song renders as fast as the CPU allows.

**Stage 3 — encode (`encodeWavPcm16`).** Channel data is extracted and written as 16-bit PCM WAV. WAV, not MP3 — lossless, no encoder latency, and the file size honestly reflects the audio quality.

## The Details That Keep It Deterministic

A shared builder isn't enough by itself. Three details matter specifically here:

### 1. `masterGain` is preview-only

`buildEffectChain` accepts a `masterVolume` parameter. Preview passes your monitor volume; export calls it with the default `1.0`. Your volume slider controls what you *hear*, never what you *download*.

### 2. Impulse responses are cached, not regenerated

Generated IRs use `Math.random()`. `getImpulse` caches a `Promise<AudioBuffer>` per preset in a `Map` — preview and export receive the *same* IR buffer. Re-generate at export time and the reverb tail would audibly differ from what you heard.

### 3. Pitch settings are data, not node state

Speed, semitones, and preservePitch are plain values injected into SoundTouch at the start of each run. There's no hidden state inside the shifter that could drift between preview and export.

## Honest Trade-offs

- **Pitch is the slow stage.** SoundTouch is single-threaded JS — that's why it gets 60% of the progress weight, and why very long tracks take a while to export.
- **Memory.** The export holds the source buffer, the pitch-processed buffer, and the offline render buffer simultaneously. This is why there's an upload limit.
- **Streaming vs. batch can differ subtly.** SoundTouch's internal state machine processes chunks identically in both paths, but real-time `PitchShifter` output goes through a `ScriptProcessorNode` with a 2048-frame buffer while export uses 8192-frame chunks. In practice the DSP math is the same; if you want bit-exact verification, render and compare waveforms — the FX stage will match exactly.

## Try It

Open [Slowed + Reverb](/tools/slowed-reverb), pick a track, dial in a preset like **Elve Den** with speed around 0.85, export, and A/B the download against the preview. The difference should be zero — that's the contract.
