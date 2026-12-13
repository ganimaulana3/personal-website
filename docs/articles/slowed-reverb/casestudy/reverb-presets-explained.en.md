<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : reverb-presets-explained
  Title      : Why These Reverb Presets: Designing Impulse Responses for Slowed + Reverb
  Excerpt    : Every preset in Slowed + Reverb is just three numbers — decay, damping, preDelay — but they encode real acoustic behavior. Here's how each one was chosen and what it sounds like.
  Category   : case-study
  Tags       : web-audio, reverb, presets, audio, casestudy
  Related    : relatedTool = "slowed-reverb"; relatedProjectSlug opsional
  SEO title  : Reverb Presets Explained: Decay, Damping & PreDelay in Slowed + Reverb
  SEO desc   : How the reverb presets in Slowed + Reverb were designed — impulse response generation, decay/damping/preDelay parameters, preset mixing, and genre mapping.
-->

Open [Slowed + Reverb](/tools/slowed-reverb) and the reverb section offers eight presets: None, Elve Den, Cloakroom, Elve Den Cloakroom, Basement, Hall, Plate, and Church. They sound meaningfully different — but under the hood, each one is just **three numbers**. This article explains what those numbers mean acoustically, how the presets were designed, and which ones fit which situation.

## Reverb Is a Fingerprint of a Room

Real reverb is what happens when sound bounces off walls, ceilings, and furniture. What makes a concert hall different from a bathroom isn't "more reverb" — it's the *shape* of the decay:

- **Decay time** — how long reflections take to die. Small rooms die fast; cathedrals ring for seconds.
- **Damping** — high frequencies get absorbed faster than lows. Carpets and curtains eat treble; stone walls reflect it. That's why real reverb tails get progressively darker.
- **Pre-delay** — the gap between the dry sound and the first reflection. Large rooms have a noticeable gap; small rooms blur it.

A `ConvolverNode` reproduces all of this with an *impulse response* — a recording (or synthesis) of what a room "sounds like" when hit with a click. Our tool generates these IRs procedurally — no samples needed — so each preset is a parameterized acoustic space.

## The Three Parameters

Every preset in `lib/audio/presets.ts` is a triple:

```ts
{ decay: number;    // seconds — tail length, -60dB point
  damping: number;  // 0..1 — how fast highs get absorbed
  preDelay: number; // seconds — gap before first reflection }
```

Mapped to the generator (`generateImpulse` in `lib/audio/impulse.ts`):

- **Decay** sets the exponential decay rate — the code targets −60dB exactly at `decay` seconds.
- **Damping** sets the starting lowpass cutoff: `18000 × 0.02^damping` Hz. At damping 0 the cutoff is 18kHz (bright); at damping 1 it's ~360Hz (very dark). The cutoff then *keeps falling* along the tail — high frequencies die first, exactly like real rooms.
- **Pre-delay** inserts silence at the head of the IR — the dry signal reaches you before any reflection.

## The Presets, Decoded

| Preset | Decay | Damping | PreDelay | Acoustic character |
|---|---|---|---|---|
| None | — | — | — | Bypass — dry only |
| Elve Den | 2.6s | 0.45 | 15ms | Medium room, warm — the signature slowed+reverb sound |
| Cloakroom | 1.4s | 0.65 | 8ms | Small, dead, dark — intimate club backroom |
| Elve Den Cloakroom | 2.0s | 0.55 | 12ms | 50/50 IR blend of the two above |
| Basement | 3.2s | 0.80 | 20ms | Long, dark, muffled — concrete underground |
| Hall | 4.5s | 0.50 | 30ms | Big bright space — concert hall energy |
| Plate | 3.6s | 0.15 | 5ms | Long but bright, no pre-delay — EMT-style plate reverb |
| Church | 5.5s | 0.70 | 40ms | Huge, distant, dark — cathedral tails |

Two details worth noting:

- **Plate is the odd one out** — damping 0.15 keeps highs alive for 3.6 seconds, and 5ms pre-delay makes reflections arrive almost instantly. That's deliberate: plate reverbs (the hardware kind used on classic records) have no "room" — just a bright metallic wash.
- **Pre-delay scales with size** — Church gets 40ms, Cloakroom 8ms. You can *hear* the room get bigger before you hear it get darker.

## Preset Mixing: Elve Den Cloakroom

One preset doesn't fit the `{decay, damping, preDelay}` shape cleanly: the blend. `elve-cloakroom` declares a `mix` array — two component presets at 0.5 weight each. The generator renders both IRs, sums them sample-by-sample, then re-normalizes to the 0.9 peak.

The result sits *between* the parents but isn't just an average — early reflections come from both spaces, and the combined decay has a slightly more complex envelope than either alone. It's a small taste of what real algorithmic reverb designers do when layering rooms.

## Choosing a Preset: A Practical Map

- **Elve Den** — the default for a reason: 2.6s is long enough to smear transients into that dreamy wash, damping 0.45 keeps vocals intelligible. Start here.
- **Cloakroom** — when the song is already dense. Short + dark reverb adds space without washing out the mix.
- **Basement** — for moody, lo-fi, or phonk-adjacent edits. Heavy damping (0.8) tames harsh highs — pairs well with slowed pitch.
- **Hall / Church** — for dramatic, cinematic edits. Use sparingly: 4.5–5.5s tails will bury fast vocal passages.
- **Plate** — when you want obvious "studio" reverb without a room's character. Great on vocals and snares.

And the **wet** slider (0–1, mapped to `wet × 1.1` gain with dry at `1 − wet × 0.5`) controls the blend — presets shape the space, wet decides how much of it you hear.

## Why Not Just One "Reverb" Knob?

Because reverb isn't one dimension. A single decay-time slider can't express "dark room" vs "bright plate" vs "huge cathedral" — those differ in *spectral* behavior over time, not just length. Three parameters per preset is the minimum that captures it, and eight presets cover the useful region of that space for the genres people actually slow down: R&B, phonk, bedroom pop, and cinematic edits.

## Try It

In [Slowed + Reverb](/tools/slowed-reverb), load the same track and flip between **Elve Den**, **Basement**, and **Church** at the same wet level — the difference in tail length and darkness is immediate. Then try **Elve Den Cloakroom** to hear what a blended space sounds like.
