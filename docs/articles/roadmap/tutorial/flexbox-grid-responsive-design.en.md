<!--
  Article metadata (fill in via admin, do not paste into content):
  Slug       : flexbox-grid-responsive-design
  Title      : Flexbox, Grid & Responsive Design: The Layout Behind This Personal Website
  Excerpt    : Why does one site feel tidy on both phones and desktops? We take apart its layout system: when to use flexbox, when to use grid, which Tailwind breakpoints are in play, and a deliberately chosen mobile-first approach.
  Category   : tutorial
  Tags       : roadmap, level-1, css, flexbox, grid, responsive-design, tailwind, frontend
  Related    : none (Level 1 roadmap topic; next level: React fundamentals)
  SEO title  : Flexbox, Grid & Responsive Design: How This Personal Website Is Laid Out
  SEO desc   : Learn flexbox, grid, and responsive design through real code: Tailwind breakpoints, the mobile-first pattern, and when to render two versions of the markup.
-->

This site looks simple: a home page, a project list, and a few audio tools. Underneath, though, there is a consistent layout system. Hardly any component "makes up" its own layout, because they all follow the same three CSS rules.

In this article we break down those rules from a pure HTML/CSS point of view, before moving on to React in the next Level 1 article.

**What you will learn:**

- When to choose flexbox and when to choose grid
- Real layout patterns used on this site, complete with code
- Tailwind breakpoints and the mobile-first approach
- When it makes sense to render two versions of the markup for mobile and desktop

## The basic principle: layout is boxes inside boxes

Modern CSS layout on this site rests on just two mechanisms:

- **Flexbox** for elements arranged in *a single row or a single column* (headers, buttons, badges).
- **Grid** for elements arranged in *two dimensions*, meaning rows and columns (hero, card grids, stats).

The rule of thumb: **if it's shaped like a line, use flex. If it's shaped like a matrix, use grid.** There are hardly any ambiguous cases, because the design was built around that pattern.

## Flexbox: one dimension, plenty of alignment options

Almost every "row" on this site is a flex container. The most common example is a card header, with the title on the left and a "View all" link on the right:

```tsx
<div className="flex items-center justify-between">
  <div className="flex items-center gap-2.5"> ... </div>
  <Link className="flex items-center gap-1"> ... </Link>
</div>
```

*The same pattern is used in `components/SkillsCard.tsx` and `components/TimelineCard.tsx`.*

A few things to notice in this example:

- `flex` turns on the flex container, with `row` as the default direction.
- `items-center` is equivalent to `align-items: center`, which centers content vertically within the row.
- `justify-between` is equivalent to `justify-content: space-between`, so the first item sticks to the left and the last item to the right.
- `gap-2.5` puts `0.625rem` of space between items. This is more modern and harder to get wrong than setting `margin` by hand on each child.

### Frequently used flex classes

| Class | CSS | What it does on this site |
|---|---|---|
| `flex-1` | `flex: 1 1 0%` | Takes up the remaining space, used on the hero text column |
| `min-w-0` | `min-width: 0` | Allows a flex item to shrink below its content size |
| `shrink-0` | `flex-shrink: 0` | Stops an item from shrinking, used on the avatar and icons |
| `truncate` | `overflow: hidden; text-overflow: ellipsis; white-space: nowrap` | Neatly cuts off skill names that are too long |

### The classic trap: `min-w-0`

`min-w-0` deserves special attention. By default, a flex item has `min-width: auto`, so it refuses to shrink smaller than its content. As a result, a single long name can break the whole row.

So if a flex item contains `truncate` or `whitespace-nowrap`, add `min-w-0`. This is the most common bug in flex layouts.

## Grid: two dimensions with clear columns

Use grid when a layout has rows *and* columns with measured proportions. There are four patterns used on this site.

### 1. Hero with fractional columns

```tsx
<section className="relative flex items-center gap-5
  md:grid md:grid-cols-[1.15fr_0.85fr] md:items-center md:gap-12">
```

*Found in `components/home/HomeContent.tsx`, with a fallback in `app/(main)/page.tsx`.*

- `md:grid-cols-[1.15fr_0.85fr]` is a Tailwind arbitrary value that translates to `grid-template-columns: 1.15fr 0.85fr`. The text column gets about 58% of the width, the photo column about 42%.
- The `fr` unit is a share of the remaining space. It is more flexible than `px` because it scales with the size of the container.
- Note the pattern: the same element is `flex` on mobile and becomes `grid` at `md`. One markup, two layouts.

### 2. Stats and badges with fixed columns

```tsx
{/* Stats on the home page */}
<div className="grid grid-cols-3 gap-3 md:gap-4">

{/* Skill badges */}
<div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:gap-3">
```

- `grid-cols-3` always produces three columns. Extra items automatically flow onto the next row.
- `grid-cols-2 sm:grid-cols-4` means 2 columns on phones and 4 columns from `sm` (640px) up. This is the heart of a responsive grid: declare the number of columns per breakpoint, not one magic number.

### 3. A responsive article list

```tsx
<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
```

*Found in `app/(main)/articles/page.tsx`.*

One grid serves three screen sizes: 1 column on phones, 2 on tablets, and 3 on desktops, without a single line of JavaScript.

### 4. Project cards: a flex direction that flips

```tsx
<div className="flex flex-col gap-5 ... sm:flex-row sm:items-center ...">
```

*Found in `components/projects/ProjectsContent.tsx`.*

This time what changes is not `flex` to `grid`, but the flex **direction**. Project cards stack vertically on phones (`flex-col`), then flip to horizontal at `sm` (`flex-row`), with the thumbnail on the left and the content on the right.

On the same page, the row of category filters uses a different pattern:

```tsx
<div className="flex items-center gap-3 overflow-x-auto pb-2 ...">
  <button className="... shrink-0 ..."> ... </button>
</div>
```

The filter chips never wrap onto a new line. `overflow-x-auto` lets them scroll horizontally, and `shrink-0` on each chip stops the buttons from shrinking when space runs out. This is responsiveness with no breakpoints at all: let it overflow, then provide room to scroll.

## Bonus: masonry with `columns`, not grid

```tsx
<section className="gap-4 md:columns-2 md:gap-6">
  <BlurFade className="mb-4 break-inside-avoid md:mb-6">
```

The card section on the home page (career, education, about, skills) uses **CSS multi-column**, not grid. The reason is that the cards have different heights, and masonry feels more natural in that case. `break-inside-avoid` prevents a card from being cut in half when content moves between columns.

## Responsive design: mobile-first with breakpoints

This site is wholeheartedly mobile-first. The base layout is written for small screens, then enhanced at larger breakpoints.

### Tailwind breakpoints in use

| Prefix | Min-width | Meaning |
|---|---|---|
| `sm:` | 640px | Landscape phones / small tablets |
| `md:` | 768px | Tablets / small laptops (**used the most**) |
| `lg:` | 1024px | Desktop |

`md:` dominates because the site container itself switches at that point:

```tsx
<div className="mx-auto min-h-dvh max-w-md px-5 ... md:max-w-6xl md:px-8 ...">
```

*Found in `app/(main)/layout.tsx`.*

The maximum content width is `28rem` (about a large phone) on mobile, then widens to `72rem` from `md` up. Every page inherits this frame, so consistent spacing comes for free.

### Double rendering: `md:hidden` vs `hidden md:flex`

For parts whose structure differs greatly between mobile and desktop, this site *deliberately* renders two versions of the markup. The goal is to avoid forcing CSS to patch over structural differences:

```tsx
{/* Stats: mobile vs desktop layout */}
<div className="md:hidden"> ... icon + short value ... </div>
<div className="hidden items-center gap-4 md:flex"> ... large icon + full value ... </div>
```

*Found in `components/home/HomeContent.tsx`.*

This approach has trade-offs:

- **Downside:** the DOM carries two versions, so the HTML is larger. State and logic also need care so they aren't duplicated. Here the values are computed once in the `stats` array, and only the presentation is doubled.
- **Upside:** each version can be optimized on its own. The stat labels on mobile, for example, deliberately use a short version (`experienceShort`) because space is tight.

### The `sizes` attribute on `next/image`

```tsx
<Image src={profile.avatarUrl} fill
  sizes="(max-width: 768px) 112px, 320px" preload />
```

The hero avatar tells the browser how wide the image *will* be rendered at each viewport. The browser then picks the best-fitting srcset candidate, saving bandwidth on phones. The layout knows how wide its box is, and `sizes` passes that requirement on to the image asset.

### A skeleton that mirrors the real layout

`HomeFallback` in `app/(main)/page.tsx` rebuilds exactly the same page frame, namely a `flex` hero, `grid-cols-3` stats, then `md:columns-2` cards, using the `Skeleton` component.

The aim is to keep the shape of the layout while data is still loading, so the real content doesn't "jump" when it arrives. A skeleton that doesn't resemble the actual grid will hurt perceived performance, and this problem often goes unnoticed.

## Summary: a usage map of this repo

| Need | Mechanism | Example |
|---|---|---|
| Card header (title + action) | flex + `justify-between` | `SkillsCard`, `TimelineCard` |
| Social / button row | flex + `gap-*` | `HomeContent` |
| Hero text column | flex, then fractional grid at `md` | `HomeContent`, `HomeFallback` |
| 3-column stats | `grid-cols-3` | `HomeContent` |
| Responsive skill badges | `grid-cols-2 sm:grid-cols-4` | `SkillsCard` |
| Article grid | `grid-cols-1 sm:2 lg:3` | `articles/page.tsx` |
| Project cards (vertical to horizontal) | `flex-col sm:flex-row` | `ProjectsContent.tsx` |
| Horizontally scrolling filter chips | `overflow-x-auto` + `shrink-0` | `ProjectsContent.tsx` |
| Masonry card section | `columns-2` + `break-inside-avoid` | `HomeContent` |
| Page container | `max-w-md md:max-w-6xl` | `app/(main)/layout.tsx` |
| Completely different content per device | double rendering `md:hidden` / `hidden md:flex` | home stats & CTA |

## Common mistakes avoided here

- **Using `margin` between children for spacing.** This site consistently uses `gap-*`, so problems with margin collapse and uneven spacing disappear.
- **Giving flex items a fixed width.** Long text is handled with `min-w-0` + `truncate`, not by cutting content with JavaScript.
- **Forcing one markup into two layouts with `!important`-style hacks.** The switch from `flex` to `grid` is done through the `md:` variant, so the class string remains the single source of truth.
- **Thinking grid is just two-dimensional flex.** Grid has *tracks* (columns and lines) that can be aligned across rows, while flex has no such concept. That is also why the masonry section uses `columns`, not grid.

## Conclusion

The layout foundation of this site can be summed up in one sentence: **flex for rows, grid for matrices, `sm`/`md`/`lg` breakpoints to level up, and always start from mobile.**

There is no layout framework and no custom CSS for positioning. Tailwind utilities plus the three patterns above are enough for the entire site, from the public pages to the admin grid.

Understanding this is a prerequisite before getting into React fundamentals, because every component in `components/` is ultimately just a function that returns these box structures.

**Next up:** in the next Level 1 article we dive into React fundamentals and see how these boxes are wrapped into reusable components.