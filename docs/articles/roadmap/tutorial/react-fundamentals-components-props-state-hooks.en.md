<!--
  Article metadata (fill in via admin, do not paste into content):
  Slug       : react-fundamentals-components-props-state-hooks
  Title      : React Fundamentals: Components, Props, State, and Hooks
  Excerpt    : The React foundations used throughout this site: components as functions, props as input, useState for interactivity, useEffect for synchronization, and useMemo/useCallback for performance.
  Category   : tutorial
  Tags       : roadmap, level-1, react, hooks, usestate, useeffect, usememo, usecallback, frontend
  Related    : modern-javascript-modules-async-array-methods, flexbox-grid-responsive-design
  SEO title  : React Fundamentals: Components, Props, State, and Hooks
  SEO desc   : Learn React fundamentals through real code: components and props, useState, useEffect with cleanup, useMemo for derived data, and useCallback for stable references.
-->

The previous two articles covered CSS and JavaScript. Now we move on to React, but not React "in theory". Almost all of its fundamental concepts are already in this repo, so we will dissect them straight from the code.

**What you will learn:**

- What a component is and how props work
- When to use `useState` and what "interactive" means
- The `useEffect` pattern along with its cleanup function
- The difference between `useMemo` and `useCallback`, and when you actually need them

## Components and props: functions that return UI

In React, **a component is an ordinary function that returns JSX**. There are no classes and no `render()`. Just functions.

```tsx
export default function SkillsCard({ skills }: { skills?: SkillData[] }) {
  const items = (skills ?? [])
    .filter((s) => s.isFeatured)
    .slice(0, 8)
    .map((s) => ({ name: s.name, iconKey: s.iconKey }));
  ...
}
```

*From `components/SkillsCard.tsx`.*

A few things to notice:

- **Props are the first parameter.** `SkillsCard` receives `skills`, an optional array (`skills?`), then turns it into `items` to be rendered.
- TypeScript types the props through the function signature. `{ skills }: { skills?: SkillData[] }` means "I accept an object with an optional `skills` field of type `SkillData[]`". No separate `propTypes` needed.
- `export default` is used for components that are imported one at a time, such as `import SkillsCard from "@/components/SkillsCard"`.

### Props can be React elements

A richer example of props is in `components/TimelineCard.tsx`. This component receives `title`, `icon` (a `ReactNode`), and `items`, then renders all three. Its parent (`HomeContent`) only has to supply the data:

```tsx
<TimelineCard
  title={dict.home.careerTitle}
  icon={<Briefcase className="h-5 w-5" />}
  items={getTimelinePreviewItems(timelineItems, "career", locale, 2)}
/>
```

The interesting one is `icon`. Props don't have to be strings or numbers. They can be whole React elements (`<Briefcase />`), so the parent controls *what* appears, while the child controls *where* it appears.

### `key` and remounting

In `TypewriterText.tsx`, there is a small trick at the end of the file:

```tsx
const segmentsKey = props.segments.map((s) => s.text).join("\0");
return <TypewriterInner key={segmentsKey} {...props} />;
```

React normally uses `key` to identify items in a list. Here it is used more creatively. If `segments` changes (for example when switching languages), `key` changes too, so React **remounts** `TypewriterInner` and all of its internal `useState` values go back to their initial values.

Without this trick, the typewriter animation would carry on with old state that no longer makes sense.

## useState: the source of interactivity

React components can be static (server components, covered in Level 2) or **interactive** (client components). Interactivity needs two things: `"use client"` on the first line of the file, and state to remember the current condition.

The simplest example is in `HomeContent.tsx`:

```tsx
const [resumeOpen, setResumeOpen] = useState(false);
```

- `useState(false)` returns two things: the current value (`resumeOpen`) and a function to change it (`setResumeOpen`).
- Clicking the CV button calls `setResumeOpen(true)`. React then re-renders the component with the new value, and `{resumeOpen && <ResumeSheet ... />}` appears.
- State is the reason components re-render. You don't change the DOM by hand. You change state, and React recalculates what should be shown.

### State working together

`TypewriterText.tsx` shows a more complex case, with four pieces of state working together:

```tsx
const [segmentIndex, setSegmentIndex] = useState(0);
const [charCount, setCharCount] = useState(segments[0]?.text.length ?? 0);
const [deleting, setDeleting] = useState(true);
const [started, setStarted] = useState(false);
```

- `segmentIndex`: which text is currently shown
- `charCount`: how many characters are shown so far
- `deleting`: whether it is in delete mode or typing mode
- `started`: whether the animation has begun

This is a common pattern. Complex state is split into several small values with one responsibility each, rather than one giant state object.

> **Rule of thumb:** if a value can be computed from props or other state, don't make it state. The variable `current = segments[segmentIndex]` is computed directly, not through `useState`, because it is *derived* and not a source of truth.

## useEffect: synchronizing with the outside world

`useEffect` runs code **after render**, for things that can't be done during render: timers, subscriptions, browser APIs, and resources that need cleanup.

### Pattern 1: a timer with cleanup

```tsx
useEffect(() => {
  const timer = setTimeout(() => {
    setCharCount((prev) => prev + (deleting ? -1 : 1));
  }, deleting ? deleteSpeed : delay);
  return () => clearTimeout(timer);
}, [started, deleting, charCount, ...]);
```

*From `TypewriterText.tsx`.*

- The **dependency array** at the end determines when the effect runs again, namely whenever one of its values changes.
- **The returned function is the cleanup.** Before the next effect runs (or the component unmounts), React calls it. Here `clearTimeout` cancels the old timer so that two timers never run at once. This prevents memory leaks and the "state update on unmounted component" bug.

### Pattern 2: resource lifecycle

```tsx
useEffect(() => {
  engineRef.current = new PreviewEngine();
  engineRef.current.setOnEnded(() => setPlaying(false));
  return () => {
    engineRef.current?.dispose();
    engineRef.current = null;
  };
}, []);
```

*From `SlowedReverbTool.tsx`.*

`PreviewEngine` is a Web Audio engine, an expensive resource that holds an audio connection. An **empty** dependency array (`[]`) means "run once on mount". Its cleanup calls `dispose()` to release the resource when the component goes away.

This is what `useEffect` is for: pairing setup and cleanup for external resources.

### Pattern 3: custom hooks

A custom hook is `useState` and `useEffect` packaged into one:

```ts
export function useScrolled(threshold = 8) {
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  return scrolled;
}
```

*From `hooks/use-scrolled.ts`.*

A custom hook is just **an ordinary function that calls hooks**. `useScrolled` wraps the scroll state, listener, and cleanup into a single call: `const scrolled = useScrolled()`, which can be used in any component.

The `use*` prefix is not a technical requirement, but React DevTools and ESLint need it to recognize the function as a hook.

## useMemo: caching derived values

`useMemo(fn, deps)` remembers the result of `fn` and only recalculates it when `deps` change.

```tsx
const itemIds = useMemo(() => items.map((i) => i.id), [items]);
```

*From `components/admin/links/LinkList.tsx`.*

Why is it needed? Because `items.map(...)` produces a **new array on every render**. A new array has a different reference, so a child that receives it considers its props changed and re-renders for nothing. `useMemo` guarantees that `itemIds` is only rebuilt when `items` actually changes.

This is not about the speed of `map` (which is cheap), but about **reference stability**. It matters when the value is passed to dnd-kit's `SortableContext`, or used as a dependency of `useEffect` and other `useCallback` calls. Without memoization, an effect could keep running because its dependency is "always new".

The same pattern appears in `AssetList.tsx` (`assetIds`), `AssetEditor.tsx` (`currentJson`), and `FeaturesSection.tsx` (`kindFeatures`, `counts`).

## useCallback: caching functions

`useCallback(fn, deps)` is `useMemo` for functions. It returns the same function reference between renders.

```tsx
const handleFile = useCallback(
  async (file: File) => { ... },
  [/* deps */]
);
```

*From `components/tools/pdf-compress/PdfCompressTool.tsx`.*

The `handleFile` function is passed to a child component (`CompressDropzone`). Without `useCallback`, every parent render creates a new function, so the child considers its prop changed and re-renders too. With `useCallback`, the function stays "stable" as long as its dependencies don't change.

`SlowedReverbTool.tsx` and `EightDTool.tsx` are full of this pattern. A dozen or more handlers (`handleFile`, `handlePitchTempo`, `handleDownload`, and so on) are wrapped in `useCallback` because they are all passed to child controls.

> **To be honest:** `useCallback` and `useMemo` don't automatically make code faster. Profile first, because for small components, the overhead of memoization can outweigh its benefit. In this repo both are used in the right places: for values passed to children or used as dependencies.

## Conclusion

These concepts complement each other:

- **Components** break the UI into functions.
- **Props** pass data downward.
- **State** remembers interactive conditions.
- **Effects** connect components to the outside world, such as timers, audio engines, and event listeners.
- **Memo and callback** keep references stable so React doesn't work for nothing.

Level 1 isn't finished yet, because there are still TypeScript, Tailwind/shadcn, and animation to go. But the React foundation is complete. From here, everything that remains is going deeper.

**Next up:** we continue to the next Level 1 topic, TypeScript, and see how types keep all these components safe.