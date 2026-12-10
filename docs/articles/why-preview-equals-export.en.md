<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : why-preview-equals-export
  Title      : Why Preview = Export: One Audio Graph for Two Contexts
  Excerpt    : How Slowed + Reverb and 8D Audio use the same audio chain for real-time preview and offline rendering — and why that's the key to trustworthy output.
  Category   : tutorial
  Tags       : web-audio, javascript, audio, architecture, tutorial
  Related    : relatedTool = "slowed-reverb"; relatedProjectSlug optional
  SEO title  : Why Preview = Export: One Audio Graph for Two Contexts (Web Audio)
  SEO desc   : The technique of building one Web Audio effect chain shared by AudioContext (preview) and OfflineAudioContext (export) — determinism, in-place updates, and trade-offs.
-->

In [Slowed + Reverb](/tools/slowed-reverb) and [8D Audio Converter](/tools/8d-audio), what you hear in the preview is **exactly** what you download. There's no "preview version" vs "export version" — one audio graph, two contexts.

This isn't an accident. It's a deliberate architectural decision, and this article explains why — plus the implementation details.

## The Problem: Two Contexts, One Sound

The Web Audio API has two main contexts:

- **`AudioContext`** — real-time, outputs to speakers. Used for preview.
- **`OfflineAudioContext`** — renders audio as if played, but without speakers and without real-time constraints. Used for export.

Both have the same node API (`createGain`, `createConvolver`, `createBiquadFilter`, etc.), but **nodes created in one context can't connect to the other** — an `AudioContext` node can't be plugged into an `OfflineAudioContext` destination and vice versa.

So the question is: how do you build an identical effect chain in two different contexts without writing the graph twice?

## The Answer: Write Once, Against `BaseAudioContext`

Both contexts are subclasses of **`BaseAudioContext`** — the parent class providing all factory methods (`createGain`, `createBiquadFilter`, `createConvolver`, `createPanner`, `destination`).

The solution is simple: the chain builder is typed against `BaseAudioContext`:

```ts
async function buildEffectChain(
  ctx: BaseAudioContext,   // not AudioContext!
  eq: EqSettings,
  reverb: ReverbSettings,
  masterVolume = 1
): Promise<EffectChain>
```

Because the parameter is `BaseAudioContext`, the same function works with `AudioContext` (preview) or `OfflineAudioContext` (export). Only the context instance changes — node topology, connection order, and parameter values are identical.

```
Preview: buildEffectChain(audioCtx, ...)      → connect to destination, monitored live
Export : buildEffectChain(offlineCtx, ...)    → startRendering() → encode WAV
```

## Why It Matters: Trust

Imagine the alternative — preview uses one implementation, export uses another. Every small difference (node order, default parameters, timing) produces a file that sounds *almost* the same. Almost — but not the same. A discerning user will hear the difference, and trust in the tool collapses.

With a single builder:

- **One source of truth.** Change the reverb chain and both preview and export change together.
- **Bugs are easier to find.** Weird behavior in export can be reproduced in preview.
- **Testing is easier.** What's tested in the browser is what gets rendered.

## Details That Make It Truly Identical

Typing against `BaseAudioContext` is necessary but not sufficient. A few other details keep the output deterministic:

### 1. Parameters normalized outside the graph

All values (EQ dB, wet 0–1, preDelay seconds, orbit position) are stored as plain settings — not node state. On rebuild, the same settings are injected again. There's no "hidden state" inside nodes that could drift between preview and export.

### 2. Impulse responses cached, not regenerated

Generated IRs use `Math.random()` — if regenerated at export time, the reverb tail would **differ** from the preview. The fix: `getImpulse` caches a `Promise<AudioBuffer>` per preset in a `Map`. Preview and export get the exact same IR buffer.

### 3. Orbit curves pre-generated, not live-computed

For the 8D tool, the orbit path is computed once as a `Float32Array` (60 points/second) from a seeded RNG. Preview and export use the same array — not a fresh computation with new randomness.

### 4. In-place updates, not careless rebuilds

When the user moves a slider, the chain isn't rebuilt — parameters update via `setTargetAtTime` (20ms transition). This prevents audio clicks/pops, but also keeps the graph stable: same nodes, same connections, only `AudioParam` values change.

```ts
chain.filters.low.gain.setTargetAtTime(eq.low, t, 0.02);
chain.wetGain.gain.setTargetAtTime(wet * 1.1, t, 0.02);
```

### 5. Rebuild only when structure changes

The chain is rebuilt only when topology changes — e.g., switching binaural ↔ speaker mode, or switching to a reverb preset needing a new IR. Non-structural parameters (EQ, wet, volume) always update in place.

## OfflineAudioContext: Predictable Rendering

`OfflineAudioContext` differs from `AudioContext` in one important way: it's **not real-time**. `startRendering()` processes the entire buffer as fast as the CPU allows, then resolves with the resulting `AudioBuffer`.

Consequences for architecture:

- **Automation must be pre-scheduled.** There's no "update later" — every `setValueCurveAtTime`, `setTargetAtTime` must be scheduled before `startRendering()` is called.
- **No user interaction during render.** Export is one-shot: build chain → schedule everything → render → encode.
- **Progress can still be reported.** For CPU-heavy pre-render stages (e.g., SoundTouch pitch), progress is tracked manually per chunk.

This is why orbit curves and IRs must be pre-generated: `OfflineAudioContext` has no "user" to wait for — everything must already be correct before rendering begins.

## The Honest Trade-offs

The "one graph, two contexts" approach has costs:

- **Memory.** `OfflineAudioContext` allocates a buffer the size of the full audio duration. A 6-minute stereo 44.1kHz song ≈ 60MB per float channel — plus source and rendered buffers. Hence the upload limit and duration warning.
- **Render time proportional to duration.** Unlike real-time preview, export needs full compute time — hence the per-stage progress indicator.
- **Not all nodes behave identically.** `ConvolverNode` needs a valid IR buffer in both contexts; `PannerNode` HRTF in `OfflineAudioContext` behaves the same but is browser-implementation-specific (Safari may fall back to `equalpower`).

## A Reusable Pattern

If you're building a similar audio tool, this pattern is worth stealing:

1. **Write the chain builder against `BaseAudioContext`.** One function, two contexts.
2. **Store settings as plain data**, not node state.
3. **Cache everything random/generated** (IRs, noise seeds, curves) — don't regenerate for export.
4. **Distinguish structural vs non-structural parameters** — rebuild only what's needed, update the rest in place.
5. **Pre-generate all automation** before `startRendering()`.

## Closing

"Preview = export" isn't a feature — it's a **contract**. Users trust that what they hear is what they get. A single audio graph shared by two contexts is the simplest way to honor that contract: no duplicated logic, no behavioral differences, no surprises in the downloaded file.

Try it yourself in [Slowed + Reverb](/tools/slowed-reverb) or [8D Audio Converter](/tools/8d-audio) — adjust something, listen to the preview, then download and compare. The difference is zero.
