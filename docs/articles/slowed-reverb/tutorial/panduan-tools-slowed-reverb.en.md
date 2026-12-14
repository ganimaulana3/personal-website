<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : panduan-tools-slowed-reverb
  Title      : Slowed + Reverb Guide: The Concept, Genres, and When to Use Each
  Excerpt    : Understand slowed + reverb as a genre — how it differs from nightcore and daycore, when each style fits, and the technical myths about pitch and tempo that keep tripping people up.
  Category   : tutorial
  Tags       : slowed-reverb, audio, genre, music, guide
  Related    : relatedTool = "slowed-reverb"; relatedProjectSlug opsional
  SEO title  : Slowed + Reverb Guide: Concept, vs Nightcore/Daycore, Tips
  SEO desc   : Understand slowed + reverb as a genre — differences from nightcore and daycore, when to use each style, and common technical misconceptions about pitch and tempo.
-->

Slowed + reverb dominates TikTok, Reels, and Shorts — but plenty of people use it without understanding what separates it from nightcore or daycore, or why pitch drops when tempo slows. This article covers the concept; for the step-by-step tool walkthrough, see [How to Make Slowed + Reverb Online](/articles/how-to-make-slowed-reverb).

## What Slowed + Reverb Actually Is

Technically, slowed + reverb is two operations in sequence:

1. **Time-stretch** — the audio's duration is extended (e.g., 0.85× means the output is ~1.18× longer)
2. **Pitch transpose** — the pitch shifts down, either following the tempo or beyond it
3. **Reverb** — the signal is washed with space to add depth and a "dreamy" feel

What makes the genre distinctive isn't any single step — it's **the combination**: slow tempo + low pitch + reverb wash creates a heavy, emotional, slightly melancholic feel. The original melody stays recognizable — that's what separates it from a true remix.

## The Genre Map: Slowed, Nightcore, Daycore, Dreamy

These four terms get mixed up constantly. Here's the map:

| Style | Speed | Pitch | Character | Best for |
|---|---|---|---|---|
| **Slowed + Reverb** | 0.75–0.9× | Down with speed | Heavy, dreamy, emotional | Sad edits, R&B, phonk, bedroom pop |
| **Nightcore** | 1.2–1.4× | Up with speed | Upbeat, energetic, fast | TikTok upbeat, pop remixes |
| **Daycore** | 0.6–0.75× | Extreme down | Slow, sometimes "robotic" | Experimental, extreme lo-fi edits |
| **Dreamy / Ambient** | 0.8–0.95× | Slightly down | Reverb-dominant layers | Background video, meditation |

The "pitch follows speed" convention is the most common default — that's where the genre's character lives. If pitch is preserved while tempo changes, the result sounds more like a lo-fi instrumental remix than classic slowed.

## The Common Misconception: Why Does Pitch Drop?

This is the most frequent technical error: people think pitch drops because "the file plays slower" (as if `playbackRate`). In reality it's subtler — modern tools like [Slowed + Reverb](/tools/slowed-reverb) use **SoundTouch**, a time-stretch library that separates tempo and pitch. Pitch drops *because it's set that way*, not as a side effect of slowing down.

That has a practical consequence — two modes you'll see offered:

- **Preserve pitch OFF (default)** — pitch = speed. This is the slowed sound we all know.
- **Preserve pitch ON** — tempo changes, pitch stays. Useful when you want the tempo effect without changing the vocal's key.

Understanding this matters when you're trying to reproduce "slowed version X" — you need to know whether the pitch drop was intentional or incidental.

## When to Use Which Style

- **Emotional/sad edit content** → slowed + reverb, medium-high wet, medium decay
- **Upbeat/high-energy content** → nightcore, no reverb or low wet
- **Lo-fi/retro vibes** → daycore or slowed with preserve pitch ON
- **Background/meditation** → dreamy, high wet, speed near 0.9×

A practical rule: **pitch down = character**, **high wet = atmosphere**, **speed = energy**. Those three knobs cover 90% of this genre.

## Privacy & Good Practice

All modern browser tools — including the one on this site — process audio **locally on your device**. Files are never uploaded, there's no server queue, nothing can leak. That matters for unreleased songs or tightly licensed content.

And the copyright note still applies: slowed + reverb is a transformative technique for your own content or within license terms — respect the original artists' work.

## Ready to Practice?

Once the concept clicks, the step-by-step walkthrough lives at [How to Make Slowed + Reverb Online](/articles/how-to-make-slowed-reverb) — upload, speed, pitch, EQ, reverb presets, and WAV export. For deeper technical dives, we also wrote about [how pitch shift works in the browser](/articles/pitch-shift-time-stretch-in-browser) and [the reverb chain](/articles/web-audio-eq-reverb-chain).
