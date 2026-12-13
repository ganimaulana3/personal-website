<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : how-i-built-8d-audio-tool
  Title      : Building 8D Audio in the Browser: HRTF, Orbit Curves & Seeded Noise
  Excerpt    : Behind the 8D Audio Converter — HRTF PannerNode, a deterministic orbit curve generator, value noise for Drift mode, and offline rendering identical to the preview.
  Category   : tutorial
  Tags       : web-audio, javascript, audio, dsp, tutorial
  Related    : relatedTool = "8d-audio"
  SEO title  : Building 8D Audio in the Browser: HRTF, Orbit Curves & Seeded Noise
  SEO desc   : Technical deep dive behind the 8D audio tool — HRTF spatial audio, seeded value noise for organic motion, Float32Array curves for AudioParam automation, and OfflineAudioContext rendering.
-->

Making a "8D audio" effect — sound orbiting the listener's head — sounds simple: play a file, and the sound keeps spinning. But the implementation has to answer a non-trivial question: **how do you move an audio source continuously on the graph, and how do you guarantee the exported file sounds exactly like the preview?**

These are the technical notes behind the [8D Audio Converter](/tools/8d-audio): how I modeled the 3D motion, made it deterministic with seeded noise, and rendered it offline — all in the browser, no server involved.

## The Core Problem: Position Must Be Continuous, Not Stepped

The Web Audio API gives us `PannerNode` — a node that positions a sound source relative to the listener. For an orbit effect, we need to change its `positionX/Y/Z` **continuously** while the song plays.

Two traps right away:

1. **Don't use `setInterval`/`requestAnimationFrame` to update position.** Audio is rendered on the audio thread with its own timeline — updates from the JS thread will sound choppy.
2. **Don't tie the orbit phase to `AudioContext.currentTime`.** Do that and pause/seek will break the orbit position.

The solution: **pre-generate the entire orbit path as a curve**, then inject it into the `AudioParam` via `setValueCurveAtTime`. The browser interpolates — sample by sample — with accurate timing.

## Coordinate System: Where Is "Forward"?

`PannerNode` works in 3D coordinates with the listener at the origin. I set the listener once when the chain is built:

- Position: `(0, 0, 0)`
- Forward: `(0, 0, -1)` — the negative Z axis is "forward"
- Up: `(0, 1, 0)`

The orbiting source is modeled on a **3D shell in the upper hemisphere**: `x = r·sin θ`, `z = -r·cos θ`, with `y` held constant just above the ears. `y > 0` is enforced on purpose — a source "going under the head" sounds weird psychoacoustically.

```
theta  = (t / period) * 2π          // azimuth angle, 4–30s period
radius = width * MAX_ORBIT_RADIUS   // Width slider → shell radius
y      = height * MAX_ELEVATION     // Height slider → elevation
```

`width` and `height` are deliberately normalized to 0–1 then mapped to meters, keeping the UI range consistent across modes.

## Seeded Noise: Drift Mode That Stays Reproducible

Periodic orbit is easy — plain sine/cosine. But organic "wandering" motion needs smooth noise, and ordinary random noise can't be reproduced.

That's where **seeded RNG** comes in. I use `mulberry32` — a ~10-line PRNG with no dependencies:

```js
function mulberry32(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
```

From there I build **2-octave 1D value noise**: noise on an integer lattice is smoothstep-interpolated, then two frequency scales (detail noise + large-motion noise) are mixed for azimuth and elevation. The result is a smooth path that never exactly repeats — but is **deterministic given the seed**.

Why determinism matters: the preview and the export must produce the exact same file the user heard. The seed lives in the settings; the Randomize button only changes the seed → new path, still consistent.

## Float32Array Curves for AudioParam

Once `(x, y, z)` positions are computed, the next step is turning them into automation. `buildOrbitCurves` samples positions at **60 points per second** across the song duration:

```js
const count = Math.ceil(duration * 60) + 1;
x[i] = pos.x; y[i] = pos.y; z[i] = pos.z; pan[i] = pos.pan;
```

A 6-minute song ≈ 21,600 points per curve — still light on memory. The curve is injected via `setValueCurveAtTime`, which accepts a `Float32Array` — official Web Audio automation, not a hack.

60Hz sampling is smooth enough for orbit motion with 4–30 second periods, and far cheaper than per-sample curves.

## Synced to the Song, Not to Time

The detail most easily missed: the orbit phase is computed from **`songTime`** — song position — not wall-clock `AudioContext` time. The consequences:

- **Pause/seek doesn't break the orbit.** Seeking is done by *slicing the curve*: compute the offset index `floor((offset/duration) × length)`, then `setValueCurveAtTime` only for the remaining duration from that point.
- **Preview = export.** `OfflineAudioContext` runs the same chain with the same curves, starting at `t=0` — no timing differences at all.

```
scheduleOrbit(chain, curves, startTime, songOffset)
// → slice curve from offset index → setValueCurveAtTime(slice, startTime, remaining)
```

## Two Output Modes: HRTF vs Stereo Pan

`PannerNode` has `panningModel: "HRTF"` — Head-Related Transfer Function, modeling how human ears capture time and frequency differences between the two ears. The result is truly 3D: elevation, front-back depth.

The catch: HRTF is **only accurate on headphones**. On speakers it sounds flat or weird. So there's a second mode — `StereoPannerNode` — which projects the 3D position into a left-right pan (`pan = x / MAX_RADIUS`).

The key: **one curve generator, two consumers**. `spatialPositionAt` produces `{x, y, z, pan, theta}` at once — binaural mode uses `x/y/z`, speaker mode only needs `pan`. Switching mode = rebuilding the node chain; the curve doesn't need regenerating.

Two small but important tweaks in `buildSpatialChain`:

- `distanceModel: "inverse"` + `refDistance = 1` + **`rolloffFactor = 0`** — without this, loudness changes as the orbit radius widens/narrows.
- The listener is set explicitly (position, forward, up vectors) — browser defaults aren't guaranteed consistent, and a wrong orientation makes the orbit sound mirrored.

## Reverb That Moves With the Source

The detail separating convincing "8D" from ordinary: **the reverb tap sits after the panner**, not before.

```
source → EQ → Panner(HRTF) ──→ dryGain  ──────────→ master → destination
                        └──→ preDelay → Convolver → wetGain ──↗
```

Because the wet signal branches *after* the spatial node, the reverb tail moves along with the source — as if the room itself spins. If reverb were tapped before the panner, its tail would sit still in the center and the effect would be far less immersive.

## A Preview Engine That Can Be Rebuilt

`SpatialPreviewEngine` wraps the whole lifecycle: load buffer → build chain → play/pause/seek → dispose. A few decisions:

- **The chain is rebuilt when switching modes** (binaural ↔ speaker) — the node types differ, so `buildSpatialChain` runs again and the old chain is disconnected. Playback position is kept as a time and resumed.
- **`cancelScheduledValues` before re-scheduling** — changing orbit parameters mid-song doesn't pile up stale automation.
- **Non-spatial parameters update in place** — EQ, wet, preDelay use `setTargetAtTime` (20ms) to avoid clicks/pops.

## Offline Rendering: Same Chain, Different Context

Export uses `OfflineAudioContext` — it renders audio as if played, but without speakers and without real-time constraints. `buildSpatialChain` is deliberately written against `BaseAudioContext` (the parent class of both contexts), so **the exact same chain** serves preview and export. The only difference is `scheduleOrbit` is called with `startTime = 0` and zero offset.

The export pipeline has three weighted-progress stages:

1. **Pitch/tempo** via SoundTouch (if enabled) — chunked + yielding, since it's CPU-heavy
2. **Spatial + EQ + reverb** in `OfflineAudioContext` — orbit curves are rebuilt against the post-pitch duration (important: if tempo changes, duration changes → curves must be regenerated)
3. **Manual WAV PCM 16-bit encoding** → `Blob` → download

## Feature Gating: Admin-Only Modes

One product decision carried along: **Drift** mode and **pitch/tempo** controls aren't shown to the public — admin-only. The implementation is a small API route (`/api/tools/features`) that checks the existing JWT session via `getCurrentUser()`, with no extra database tables or device fingerprinting. The client fetches once on mount; for non-admins, the Drift option isn't rendered at all and `handleSpatial` forces `motion: "drift"` back to `"orbit"` — gated at two layers (UI + logic).

## Trade-offs Accepted

- **HRTF ≠ always better.** Safari inconsistently supports `panningModel: "HRTF"` and may fall back to `equalpower` — Speaker mode is the safety net.
- **Memory.** A 6-minute song's PCM buffer ≈ 60MB per float channel; `OfflineAudioContext` needs ~2× — hence the 100MB upload limit and duration warning.
- **WAV, not MP3.** In-browser MP3 encoding is too heavy; WAV PCM is lossless and sufficient for this use case.
- **Not studio-grade.** SoundTouch and the browser's built-in HRTF are a middle ground — a reasonable trade-off for a free, install-free tool.

## Closing

The core of this tool isn't the audio nodes — `PannerNode`, `ConvolverNode`, and `StereoPannerNode` already exist. What was built is **a determinism layer on top**: seeded noise for reproducible motion, Float32Array curves for smooth automation, sync to song position, and one graph shared by preview and export.

Try it at the [8D Audio Converter](/tools/8d-audio) — use headphones for Binaural mode, and notice the difference if you switch to Speaker mode.
