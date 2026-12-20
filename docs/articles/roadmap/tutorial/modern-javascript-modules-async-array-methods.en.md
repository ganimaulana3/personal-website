<!--
  Article metadata (fill in via admin, do not paste into content):
  Slug       : modern-javascript-modules-async-array-methods
  Title      : Modern JavaScript: ES Modules, async/await, and Array Methods
  Excerpt    : Three JavaScript skills used in almost all of this site's code: the import/export module system, async/await for data fetching, and array method chains for processing data.
  Category   : tutorial
  Tags       : roadmap, level-1, javascript, es-modules, async-await, array-methods, frontend
  Related    : flexbox-grid-responsive-design (previous Level 1 article)
  SEO title  : Modern JavaScript: ES Modules, async/await, and Array Methods
  SEO desc   : Learn ES modules, async/await, and array methods through real code: imports with the @/ alias, Promise.all in server components, and filter-map-sort chains.
-->

The previous article covered CSS. Now we move on to the language that drives everything else: JavaScript.

The good news is that you don't need to learn JavaScript in general. Almost everything you need is already in this repo, so we will break down three Level 1 topics through code that is actually in use: ES modules, async/await, and array methods.

**What you will learn:**

- How `import`/`export` and the `@/` path alias work
- When to use `async`/`await`, and why `Promise.all` matters
- The array method patterns that dominate this codebase

## ES modules: every file is a module

Not a single `.ts` or `.tsx` file in this project runs as a "plain script". All of them are **ES modules**: files with `import` at the top and `export` further down. There are three things to understand.

### 1. `import` and `export` are a contract between files

```ts
import { prisma } from "@/lib/prisma";
import { normalizeArticleCategory, type ArticleStatus } from "@/lib/articles";

export async function getPublishedArticles(): Promise<ArticleSummary[]> { ... }
```

*From `lib/articles-server.ts`.*

- `import { x }` pulls in a named binding, and `export function` exposes it.
- Only one `export default` is allowed per file. It is used for page components and UI components, for example `export default function Home()`.
- `import type` (or an inline `type` as above) marks an import that is only used for types. It is removed at compile time, so it adds nothing to the bundle size.

### 2. The `@/` alias replaces long relative paths

```jsonc
// tsconfig.json
"paths": { "@/*": ["./*"] }
```

That is why you always see `import X from "@/components/..."` and not `../../../components/...`. The alias works across the whole project, including files in `app/` and `components/`.

### 3. Dynamic `import()` for code splitting

```tsx
const ResumeSheet = dynamic(() => import("@/components/home/ResumeSheet"), {
  ssr: false,
});
```

*Found in `components/home/HomeContent.tsx`.*

Calling `import()` as a function (rather than as a static statement at the top of the file) tells the bundler to split `ResumeSheet` into its own chunk. That chunk is only downloaded when it is needed. The resume sheet is rarely opened, so it doesn't need to be in the initial bundle.

Note `ssr: false` as well. This component needs browser APIs, so it must not be rendered on the server.

> **Note:** the `"use client"` directive on the first line of a file marks that the file (along with its imports) runs in the browser, not on the server. We cover this topic in a Level 2 article.

## async/await: waiting without blocking

JavaScript is single-threaded. It cannot "wait" for a database synchronously without freezing the whole page. `async`/`await` lets us write asynchronous code that reads like synchronous code.

### An async server component

```tsx
async function HomeLoader() {
  const [profile, timelineItems, skills, projectCount, currentYear] =
    await Promise.all([
      getProfile(),
      getTimelineItems(),
      getSkills(),
      getPublishedProjectCount(),
      getCurrentYear(),
    ]);
  ...
}
```

*From `app/(main)/page.tsx`.*

There are three lessons in this one snippet:

- An `async function` may use `await`. This function runs on the server and returns JSX once the data arrives.
- `Promise.all([...])` runs all five queries in **parallel**, not one after another. If you wrote the `await`s one by one, the waiting time would be the *sum* of all the queries. With `Promise.all`, you only wait as long as the slowest query.
- The results are `await`ed once and then shared, so there is no unnecessary nested fetching.

The same pattern appears in `lib/skills-server.ts`, where three Prisma queries are combined in a single `Promise.all`.

### Server actions: async functions called from the client

```ts
export async function saveProjectAction(
  payload: ProjectFormPayload
): Promise<SaveProjectResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Sesi Anda telah berakhir..." };
  }
  ...
}
```

*From `app/admin/(dashboard)/projects/actions.ts`.*

Notice the pattern: the server action **returns a result object** instead of throwing an error. The `{ ok: false, error }` shape keeps handling in the client form uniform. Just check `result.ok`, then show `result.error` if it failed.

Inside, `await` waits for the session check and the database queries. From the client side, the call stays simple: `await saveProjectAction(payload)`.

### `await` for async framework APIs

```ts
export async function getRequestLocale(): Promise<Locale> {
  const store = await cookies();   // cookies() is an async API
  ...
}
```

*From `lib/i18n/server.ts`.*

In modern Next.js, even framework APIs such as `cookies()` are async. Every `await` in this article comes down to the same thing: I/O (database, filesystem, request) that cannot be answered instantly.

## Array methods: immutable transformation chains

There are hardly any traditional `for` loops in this codebase. Data is processed with **method chains**, and each method returns a new array without changing the original.

### The canonical example: timeline preview

```ts
return (items ?? [])
  .filter((i) => i.type === type)      // drop items of other types
  .slice(0, limit)                      // take the first N
  .map((item) => ({                     // reshape each item
    year: item.year,
    title: resolveTimelineText(item, locale, "title") ?? "",
    subtitle: resolveTimelineText(item, locale, "subtitle") ?? "",
  }));
```

*From `lib/timeline.ts`.*

Read the chain from left to right: `filter`, `slice`, then `map`. This order is almost always right: filter first, limit, and only then reshape. If you reverse it (`map` before `filter`), you process items that end up being thrown away.

### Other methods that show up often

| Method | Example in the repo | What it does |
|---|---|---|
| `find` | `translations.find((t) => t.locale === locale)` | Gets the first matching item. For lookups, not transformations |
| `filter` + `findIndex` | tag dedup in `saveProjectAction` | `tags.filter((t, i) => tags.findIndex(...) === i)` removes duplicates by comparing against the first index |
| `sort` | `[...items].sort(...)` in `lib/skills.ts` | Always copy first. `sort` mutates the original array, while `[...items]` keeps the source data intact |
| `map` into `new Map` | `new Map(categories.map((c) => [c.slug, c]))` in `lib/timeline.ts` | Turns an array into an O(1) lookup, so a category can be found by slug without repeated `find` calls |
| `flatMap` + `Set` | `new Set(groups.flatMap((g) => g.items.map((i) => i.id)))` in `lib/skills-server.ts` | Flattens nested arrays, then removes duplicates. One line replaces a nested loop |
| `reduce` | `views.reduce((sum, v) => sum + v, 0)` in `lib/tiktok/client.ts` | Accumulation, used to total up views for insight statistics |

### Bonus: layered fallbacks with `?.` and `||`

```ts
const title =
  preferred?.title?.trim() ||
  idRow?.title?.trim() ||
  article.title ||
  enRow?.title?.trim() || "";
```

*From `resolveArticleLocale` in `lib/articles.ts`.*

This is not an array method, but it is a pattern that appears just as often. Optional chaining (`?.`) and the `||` operator form a fallback chain: try the requested locale, then `id`, then the article's default, then `en`, and finally an empty string.

This pattern is everywhere: locale resolution, optional data from the database, or fields that may be empty.

## Conclusion

These three topics are really one story:

- **Modules** determine what can be imported from where.
- **async/await** determines when data arrives.
- **Array methods** determine how that data is shaped before it is rendered.

**Next up:** in the next article we get into React fundamentals, namely `useState`, `useEffect`, and how these three skills are used inside components.