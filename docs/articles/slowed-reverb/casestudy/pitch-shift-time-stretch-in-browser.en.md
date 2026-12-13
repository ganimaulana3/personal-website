<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : pitch-shift-time-stretch-in-browser
  Title      : How Pitch Shift & Time-Stretch Actually Work in the Browser
  Excerpt    : A deep-dive into SoundTouch inside Slowed + Reverb — WSOLA stretching, the rate/tempo math trick, chunked offline processing, tail flushing, and why the artifacts fit the slowed aesthetic.
  Category   : case-study
  Tags       : web-audio, javascript, audio, soundtouch, dsp, pitch-shift, time-stretch, tutorial
  Related    : relatedTool = "slowed-reverb"; relatedProjectSlug opsional
  SEO title  : How Pitch Shift & Time-Stretch Work in the Browser (SoundTouch Deep-Dive)
  SEO desc   : How Slowed + Reverb does pitch shift and time-stretch in the browser — SoundTouch WSOLA internals, the tempo/pitch ratio math, chunked processing, and honest trade-offs.
-->

Last time we looked at the [preview engine](/articles/slowed-reverb-preview-engine) and the [full render pipeline](/articles/slowed-reverb-preview-equals-export). This article zooms all the way in: **what is actually happening inside the pitch shifter?** The slowed + reverb sound lives or dies in this one stage, so it's worth understanding properly.

## Why the Browser Needs a Library at All

The Web Audio API gives you `playbackRate` and `detune` — and that's about it. Neither does what we need:

- `playbackRate = 0.85` resamples the audio: it slows down *and* drops the pitch an octave-ish. That's tape-stop, not slowed.
- `detune` shifts pitch but leaves duration untouched.

What slowed + reverb wants is **independent control of duration and pitch** — and for the signature sound, pitch is *derived from* tempo (slower = lower). That combination is called **time-stretching with pitch transposition**, and no native Web Audio node does it. So the tool pulls in **SoundTouch** (`soundtouchjs`), a DSP library that does both in pure JavaScript on raw sample buffers.

## What SoundTouch Actually Does

SoundTouch is not magic — it's two cooperating algorithms:

**1. WSOLA time-stretching.** WSOLA (Waveform-Similarity Overlap-Add) works by chopping the signal into overlapping grains, then finding *similar* grain positions in the input to place at each output position. Instead of naive overlap-add (which smears transients and sounds phasey), WSOLA searches for alignment that maximizes waveform similarity — so drums stay punchy even at extreme stretch ratios.

**2. Rate transposition for pitch.** Pitch shifting is implemented as resampling plus WSOLA correction: speed the signal up to shift pitch, then time-stretch it back to the target duration. Pitch and duration become independently controllable parameters.

The output isn't sample-accurate to a studio plugin — there are artifacts (a slight "watery" phase smear on sustained notes, softened transients at extreme settings). But here's the thing: **those artifacts are part of the aesthetic**. Slowed + reverb is a lo-fi genre. Listeners don't want transparent time-stretch; they want the denoised, underwater, slightly smeared character that phase-vocoder-style processing gives for free.

## The Semantics Trick: One Library, Two Knobs

SoundTouch exposes `pitch` and `tempo` as multipliers, but their interaction is subtle. Internally:

```
output duration = input duration / tempo
output pitch    = pitch parameter (relative to input)
```

To get a slowed sound you want duration *longer* (tempo < 1 → `speed` 0.85) **and** pitch *lower*. If you set `pitch = 0.85` naively you get the right pitch shift — but the slowed aesthetic actually wants pitch to track tempo, which is what `preservePitch = false` does:

```ts
export function pitchRatioFor(settings: PitchTempoSettings): number {
  const semi = semitoneRatio(settings.pitchSemitones);
  return settings.preservePitch ? semi : settings.speed * semi;
}
```

- `preservePitch = false` (default): `pitch = speed × 2^(semitones/12)`. Speed 0.85 with no semitone offset → pitch ratio 0.85, i.e. roughly −2.7 semitones. Slow it more, drop it lower. That's the slowed sound.
- `preservePitch = true`: pitch ratio = semitone ratio only — duration changes, pitch stays put. Useful for karaoke-style tempo changes.
- `pitchSemitones` adds an independent offset on top, ±12 semitones.

One line of math decides the character of the whole effect — and the *same* function feeds both the live preview shifter and the offline renderer, so what you hear is what you get.

## Chunked Processing: Feeding a Hungry Algorithm

SoundTouch doesn't take a file — it takes a stream. `processPitchTempo` (`lib/audio/pitch.ts`) feeds it in **8,192-frame chunks** of interleaved stereo:

```ts
const interleaved = new Float32Array(CHUNK_FRAMES * 2);
// ...deinterleave L/R into interleaved[i*2 + c]...
st.inputBuffer.putSamples(interleaved, 0, n);
st.process();
drain(); // pull whatever output is ready
```

Three details make this work in a browser tab:

**Interleaving.** SoundTouch wants L/R interleaved (`L0 R0 L1 R1 …`). The code builds that buffer manually per chunk, up-mixing mono sources by duplicating channel 0.

**Draining.** `process()` doesn't guarantee output per input — WSOLA lookahead means output lags input. After every chunk, `drain()` pulls `st.outputBuffer` until empty into the output `AudioBuffer`.

**Yielding.** Every 8 chunks it does `await new Promise(r => setTimeout(r, 0))` — otherwise a 4-minute song would freeze the tab. The progress callback (`onProgress`) is what drives the "pitch" stage of the export progress bar.

## The Tail Problem: Why Flush Rounds Exist

When the input ends, SoundTouch still holds audio hostage — the WSOLA overlap window and rate-transposer buffers contain the *end* of the song. If you just stop feeding, you lose the outro.

So after the main loop, the code enters a flush phase:

```ts
for (let i = 0; i < MAX_FLUSH_ROUNDS; i++) {
  st.process();
  const before = st.outputBuffer.frameCount;
  drain();
  if (before === 0) {
    emptyRounds++;
    if (emptyRounds >= 8) break;  // 8 consecutive empty rounds = truly done
  } else {
    emptyRounds = 0;
  }
}
```

Keep calling `process()` with no new input until the output buffer stays empty for 8 consecutive rounds — that's the algorithm telling you it's drained. `MAX_FLUSH_ROUNDS` (20,000) is a safety net against a pathological infinite loop.

Finally, the output buffer is **trimmed to the actual written length** — the pre-allocated estimate (`input / speed × 1.25 + 8192`) is deliberately generous because underestimating means clipped audio, and clipping a reverb tail is unforgivable.

## The Neutral Shortcut

```ts
if (isNeutralPitchTempo(settings)) return source;
```

Speed 1.0, no semitones, preservePitch off → skip SoundTouch entirely and return the input buffer. Free optimization, and it guarantees a "no-op" export is bit-identical to the upload.

## Honest Trade-offs

- **CPU-bound, single-threaded.** SoundTouch runs on the JS main thread — that's why pitch gets 60% of the export progress weight, and why very long tracks take a while.
- **Memory.** Source buffer + interleaved chunks + output buffer + the OfflineAudioContext render all coexist. It's the main reason the uploader caps file size/duration.
- **Artifact ceiling.** WSOLA handles moderate stretch well; pushing speed to 0.5 produces audible graininess. The UI's speed range is deliberately bounded for this reason.
- **Not a phase vocoder.** SoundTouch preserves transients better than classic phase-vocoder approaches but can still smear very dense mixes. For the slowed genre this is a feature, not a bug.
- **Real-time vs offline share the math but not the cadence.** Preview streams 2,048-frame quanta through a `ScriptProcessorNode`; export uses 8,192-frame chunks. Same algorithm, same parameters — see [why preview equals export](/articles/why-preview-equals-export) for how the pipeline guarantees they agree.

## Try It Yourself

Open [Slowed + Reverb](/tools/slowed-reverb), load a track, and drag the speed slider while playing — you're hearing SoundTouch's WSOLA output live. Then export and A/B the download: the "watery" tail and softened transients you hear are the algorithm's signature, baked into the file.
