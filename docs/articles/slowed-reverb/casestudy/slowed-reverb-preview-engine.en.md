<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : slowed-reverb-preview-engine
  Title      : Inside the Slowed + Reverb Preview Engine: Real-Time SoundTouch in the Browser
  Excerpt    : How the live preview works — a streaming PitchShifter over ScriptProcessorNode, a connect/disconnect play trick, in-place parameter updates, and generated reverb IRs.
  Category   : tutorial
  Tags       : web-audio, javascript, audio, soundtouch, real-time, tutorial
  Related    : relatedTool = "slowed-reverb"; relatedProjectSlug opsional
  SEO title  : How the Slowed + Reverb Real-Time Preview Engine Works
  SEO desc   : A technical look at the Slowed + Reverb preview: streaming SoundTouch pitch/tempo, the connect/disconnect play trick, in-place FX updates, and procedural impulse responses.
-->

In our earlier article we covered the [export side](/articles/slowed-reverb-preview-equals-export): SoundTouch in chunks, `OfflineAudioContext`, WAV encoding. But the preview is a different beast — it has to sound the same while running **live**, responding to sliders in milliseconds. This article is about that engine.

## The Challenge: Real-Time Pitch Shifting

For export, SoundTouch gets the whole file and processes it in 8,192-frame chunks. For preview, there's no "whole file" moment — audio must flow continuously, 2,048 frames at a time, fast enough to keep up with playback.

The Web Audio API has no pitch-shift node, so the tool uses `soundtouchjs`'s **`PitchShifter`** class — which wraps SoundTouch around a `ScriptProcessorNode`. Every audio quantum (2048 frames ≈ 46ms at 44.1kHz), the script processor feeds samples into SoundTouch and emits pitch/tempo-shifted output.

```ts
const shifter = new PitchShifter(ctx, buffer, 2048, onEnded);
shifter.pitch = pitchRatioFor(settings);
shifter.tempo = settings.speed;
```

The same `pitchRatioFor` math as export — so the character you hear is the character you get.

## The Play/Pause Trick: Connect and Disconnect

`ScriptProcessorNode` is unusual: its callback only runs **while the node is connected to the output graph**. That enables a cheap trick for transport control:

- **Play** → `shifter.node.connect(chain.input)` — the processor wakes up, SoundTouch streams.
- **Pause** → `shifter.node.disconnect(chain.input)` — the processor goes silent. SoundTouch's internal state is preserved, so playback resumes exactly where it stopped — no restart, no click.

No separate "pause" logic, no buffer bookkeeping. Connection state *is* the transport state.

## Sliders That Don't Rebuild Anything

Moving a slider mid-playback must not interrupt the audio. Two mechanisms handle this:

**Pitch/tempo** — `setPitchTempo` just writes `shifter.pitch`/`shifter.tempo`. SoundTouch applies new values on the next chunk. No nodes touched.

**EQ / wet / volume** — `updateEffectParams` calls `setTargetAtTime` (20ms ramp) on the existing `AudioParam`s:

```ts
chain.filters.low.gain.setTargetAtTime(eq.low, t, 0.02);
chain.wetGain.gain.setTargetAtTime(wet * 1.1, t, 0.02);
```

The graph topology never changes — same nodes, same connections, only parameter values glide. That's why slider moves sound smooth instead of clicky.

## When Structure *Does* Change: Preset Switching

The one case that requires a rebuild is switching reverb presets — each preset needs its own impulse response in the `ConvolverNode`. `setReverbPreset` builds a whole new chain, then **transfers the shifter's connection** to the new input and disconnects the old chain. If audio was playing, it keeps playing through the swap.

## Generated Reverb: IRs From Pure Math

No IR files needed — `generateImpulse` synthesizes stereo impulse responses procedurally:

1. **Stereo decorrelated noise** — independent left/right so the reverb feels wide
2. **Exponential decay** — `exp(-6.9078·t/decay)` gives −60dB at the tail end
3. **Time-varying one-pole lowpass** — cutoff starts at up to 18kHz and *falls* along the tail, simulating how real rooms absorb high frequencies (that's the `damping` parameter)
4. **Peak normalization to 0.9** — consistent wet levels across presets

Presets are just `{decay, damping, preDelay}` triples — "Elve Den" is 2.6s decay, "Church" is 5.5s. Some presets **mix** IRs: `elve-cloakroom` sums the Elve Den and Cloakroom impulses at 50/50 weights, then normalizes. If a preset references a real `.wav` IR file that fails to load, it silently falls back to generation — and every result is cached per preset in a `Map`, so preview and export share the exact same buffer.

## The Unsexy Details That Matter

- **iOS Safari** requires `AudioContext.resume()` inside a user gesture — `play()` calls it before connecting, and the connect happens after the resume promise settles so no audio is dropped.
- **Seek** uses SoundTouch's `percentagePlayed` setter. After a track ends, the shifter sits at the end of its internal stream — seeking or replaying rebuilds it from the buffer first.
- **`masterGain` is preview-only** — your volume slider drives monitor loudness; export always renders at unity gain.
- **Mono sources** get up-mixed to stereo for the shifter's interleaved buffer; the effect chain handles the rest.

## Honest Trade-offs

`ScriptProcessorNode` is deprecated in favor of `AudioWorkletNode` — the migration is planned but non-trivial, since `soundtouchjs`'s `PitchShifter` is built around the script processor API. Latency is ~46ms per quantum plus SoundTouch's own lookahead — fine for monitoring, irrelevant for export. And SoundTouch is a phase vocoder: great for the slowed aesthetic, not transparent enough for critical listening.

## Closing

The preview engine is a juggling act: streaming DSP, graph lifecycle hacks, cached randomness, and gesture-gated audio — all so that what you hear while tweaking sliders is *literally* what downloads. Try it at [Slowed + Reverb](/tools/slowed-reverb): drop in a track, ride the speed slider, and flip between **Elve Den** and **Basement** mid-playback.
