<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : web-audio-eq-reverb-chain
  Title      : Building a 3-Band EQ + Convolver Reverb in Web Audio (No Plugins Needed)
  Excerpt    : How Slowed + Reverb's FX stage works — three BiquadFilterNodes, a parallel dry/wet ConvolverNode send, generated impulse responses, and in-place parameter updates that never rebuild the graph.
  Category   : case-study
  Tags       : web-audio, javascript, audio, eq, reverb, convolver, biquad, tutorial
  Related    : relatedTool = "slowed-reverb"; relatedProjectSlug opsional
  SEO title  : 3-Band EQ + Convolver Reverb in Web Audio — Implementation Deep-Dive
  SEO desc   : How Slowed + Reverb builds its EQ and reverb stage with pure Web Audio — BiquadFilterNode EQ, parallel dry/wet ConvolverNode, procedural impulse responses, and click-free parameter updates.
-->

After SoundTouch finishes its pitch/tempo work, the audio flows into the FX stage — EQ and reverb. This stage is a study in doing a lot with very few nodes: **three biquad filters, one delay, one convolver, three gains**. Here's how `buildEffectChain` (`lib/audio/graph.ts`) puts it together, and why every choice is deliberate.

## The EQ: Three Biquads, Carefully Placed

A "3-band EQ" sounds simple but the node choices matter. The chain is three `BiquadFilterNode`s in series:

```ts
const eqLow  = ctx.createBiquadFilter();  // lowshelf, 200 Hz
eqLow.frequency.value = 200;
eqLow.gain.value = eq.low;                // ±12 dB

const eqMid  = ctx.createBiquadFilter();  // peaking, 1 kHz
eqMid.frequency.value = 1000;
eqMid.Q.value = 0.9;
eqMid.gain.value = eq.mid;

const eqHigh = ctx.createBiquadFilter();  // highshelf, 4 kHz
eqHigh.frequency.value = 4000;
eqHigh.gain.value = eq.high;
```

Why these frequencies? They map to perceptual anchors: **200 Hz** is where mud and warmth live (the "boom" of a slowed track), **1 kHz** is the presence/vocal region, and **4 kHz** is air and hiss. Shelves for low/high give broad tonal shaping without phasey resonance; the mid uses a wide `Q = 0.9` peaking filter so it behaves like a gentle presence control rather than a surgical notch.

Three nodes. No preamp, no spectrum analyzer, no oversampling — for a ±12 dB gentle EQ, that's all you need.

## The Reverb: One ConvolverNode, One Impulse

Reverb in Web Audio is `ConvolverNode` — convolution in the frequency domain, which is mathematically "play back the impulse response." Feed it a recording of a real room and you get that room. Feed it a synthetic IR and you get a synthetic space.

The topology is a **parallel send/return**, not serial:

```
EQ out ──→ dryGain ──────────────→ masterGain → destination
       └──→ preDelay → convolver → wetGain ──↗
```

Parallel matters: the dry signal stays untouched, and the wet path *adds* space on top. Serial reverb would wash out the original — parallel keeps transients intact while the tail blooms behind them.

Two details in the wet path:

- **`preDelay` (`DelayNode`, max 0.5s)** — a few milliseconds of silence before the first reflection. Real rooms have it; without it, reverb smears into the dry signal and sounds unnatural. Presets use 5–40ms.
- **Dry/wet gains that never hit zero** — `dryGain = 1 − wet × 0.5`, `wetGain = wet × 1.1`. Even at max wet, dry keeps 50% — the slowed sound needs the dry body under the wash. The ×1.1 on wet compensates for convolution energy loss so presets feel consistent.

## The "None" Preset Is a Bypass, Not a Zero

`preset.none` skips `createConvolver` entirely — no IR decode, no convolution CPU cost. The wet path still exists in the graph but `wetGain` is forced to 0 and `dryGain` to 1. Cheap insurance: even if the wet path were accidentally connected, it contributes silence.

## IRs From Math, Not Files

Each preset is a `{decay, damping, preDelay}` triple. `generateImpulse` synthesizes a stereo IR procedurally (details in the [preview engine article](/articles/slowed-reverb-preview-engine)): decorrelated L/R noise, exponential decay to −60dB, and a one-pole lowpass whose cutoff *falls* along the tail — simulating how real rooms absorb highs.

`getImpulse` adds three behaviors worth noting:

- **File override** — a preset can point at a real `.wav` IR in `/public`; if the fetch fails it silently falls back to generation.
- **Mix presets** — `elve-cloakroom` sums the Elve Den and Cloakroom IRs at 50/50 weights, then renormalizes. Custom spaces without new DSP code.
- **Caching** — IRs are cached per preset in a `Map` as `Promise<AudioBuffer>`. Generated IRs use `Math.random()`, so caching is what guarantees the *same* reverb tail in preview and export.

## Sliders Without Clicks: `setTargetAtTime`

Moving an EQ or wet slider mid-playback must not zipper or click. `updateEffectParams` never touches topology — it ramps every parameter with a 20ms time constant:

```ts
chain.filters.low.gain.setTargetAtTime(eq.low, t, 0.02);
chain.filters.mid.gain.setTargetAtTime(eq.mid, t, 0.02);
chain.filters.high.gain.setTargetAtTime(eq.high, t, 0.02);
chain.dryGain.gain.setTargetAtTime(1 - wet * 0.5, t, 0.02);
chain.wetGain.gain.setTargetAtTime(wet * 1.1, t, 0.02);
chain.preDelay.delayTime.setTargetAtTime(preDelaySec, t, 0.02);
```

Same nodes, same connections — only `AudioParam` values glide. That's the entire trick behind smooth sliders.

The one operation that *does* rebuild is switching presets, because each preset owns a different IR buffer. `setReverbPreset` builds a fresh chain and transfers the shifter's connection — audio keeps playing through the swap (see the [preview engine article](/articles/slowed-reverb-preview-engine) for the transfer mechanics).

## One Builder, Two Contexts

`buildEffectChain` is typed against `BaseAudioContext`, not `AudioContext`. That means the exact same function builds the graph for:

- **Preview** — a live `AudioContext` → speakers
- **Export** — an `OfflineAudioContext` → rendered `AudioBuffer` → WAV

Same nodes, same parameters, same IR cache. This is the architectural reason preview and export can't drift — covered in depth in [why preview equals export](/articles/why-preview-equals-export).

## Honest Trade-offs

- **ConvolverNode cost scales with IR length.** A 5.5s Church IR convolves every output sample against ~240k taps. On long tracks this is the second-heaviest stage after SoundTouch — fine on desktop, noticeable on low-end phones.
- **Tail truncation at export.** `renderToWav` sizes the `OfflineAudioContext` to exactly the processed duration, so reverb ringing *past* the final note is cut at the file boundary. For most tracks the tail decays naturally before the end; on abrupt endings you may hear the tail clamp. A future improvement would pad the offline render by the preset's decay time.
- **Generated IRs are approximations.** Exponential noise + falling lowpass gets you "dark hall" convincingly, but it can't reproduce early reflections or flutter echoes of a real room. That's what the `irFile` escape hatch is for.
- **EQ is fixed-frequency.** Three bands at 200Hz/1kHz/4kHz cover the useful range for this tool, but they're not parametric — you can't move the mid peak. Deliberate simplicity; the genre doesn't need surgical EQ.

## Try It Yourself

Open [Slowed + Reverb](/tools/slowed-reverb), load a track, and A/B **None** vs **Church** — the difference between dry and 5.5s of generated hall is the entire reverb engine in one click. Then ride the wet slider while it plays: the 20ms ramps are why it sounds like a studio fader instead of a zipper.
