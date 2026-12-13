<!--
  Metadata artikel (isi di admin, jangan ikut dipaste ke content):
  Slug       : sanitize-article-html-toc
  Title      : Rendering Article HTML Safely in Next.js — Sanitize, Then Build the TOC
  Excerpt    : How article content written in TipTap (or pasted as markdown) goes from dirty HTML in the database to a sanitized, anchor-ready page — allowlists, scheme checks, auto noopener links, and a table of contents generated in the same pass.
  Category   : case-study
  Tags       : nextjs, sanitize-html, xss, tiptap, security, architecture
  Related    : none (blog infrastructure, no related tool)
  SEO title  : Sanitizing Article HTML and Generating a TOC in Next.js
  SEO desc   : A case study on safely rendering rich-text article HTML in Next.js: sanitize-html allowlists, scheme filtering, external link hardening, and TOC generation in one pass.
-->

Article content on this site is stored as raw HTML in Postgres — written in a TipTap rich-text editor or pasted as markdown and converted with `marked`. On the article page it goes straight into `dangerouslySetInnerHTML`. That name is a warning label, so before any of that HTML touches the DOM it passes through one function: `sanitizeArticleHtml` in `lib/article-sanitize.ts`. This article is about what that function does, and why the table of contents is built in the *same* pass.

## The Problem: Stored HTML Is Still Untrusted HTML

"But only I write articles" is true — and irrelevant. Defense in depth doesn't care who the author is:

- **The editor isn't the only writer.** Content can be seeded, imported, or pasted from elsewhere.
- **Markdown conversion is markup too.** `marked` output is HTML generated from text — a pasted `<script>` or `javascript:` link survives conversion.
- **`dangerouslySetInnerHTML` bypasses React entirely.** No escaping, no virtual DOM protection. Whatever string you hand it is parsed as HTML, scripts and all.
- **One bad row poisons every visitor.** Stored XSS doesn't hit the author — it hits everyone who reads the article.

The fix is boring and correct: sanitize on the way *out*, at render time, not on the way in. The database keeps the original content; every request gets a freshly cleaned version.

## Layer 1: An Allowlist, Not a Blocklist

`sanitize-html` is configured with `allowedTags` — an explicit list of 24 tags the article format actually uses:

```ts
const ALLOWED_TAGS = [
  "p", "h2", "h3", "h4", "ul", "ol", "li",
  "a", "img", "blockquote", "code", "pre",
  "strong", "em", "br", "hr",
  "table", "thead", "tbody", "tr", "th", "td",
];
```

Everything else — `script`, `iframe`, `form`, `style`, event-handler attributes, `onerror` on images — is stripped. The key word is *allowlist*: a blocklist would need updating every time someone invents a new nasty tag; an allowlist only needs updating when you add a legitimate feature.

Attributes are allowlisted per-tag, which is stricter than a global list:

```ts
allowedAttributes: {
  a:    ["href", "target", "rel"],
  img:  ["src", "alt", "width", "height"],
  code: ["class"],   // syntax highlighting survives
  pre:  ["class"],
  h2:   ["id"], h3: ["id"], h4: ["id"],
}
```

Note what's *absent*: `img` gets no `onerror`, `style`, or `srcset` tricks; headings get `id` (needed for anchors) but nothing else. `class` survives on `code`/`pre` so highlighted code blocks keep their colors.

## Layer 2: URL Schemes Are the Real XSS Vector

Tag allowlists don't stop the classic `<a href="javascript:alert(1)">` or `<img src="x" onerror="...">` — well, the `onerror` is gone with the attributes, but a `javascript:` href would still work. That's what `allowedSchemes` handles:

```ts
allowedSchemes: ["http", "https", "mailto"]
```

Any URL not starting with those schemes is dropped — `javascript:`, `data:`, `vbscript:` all neutralized at the attribute level. For a content site this is nearly sufficient; `data:` images are the only casualty, and nobody needs embedded base64 images in articles.

## Layer 3: `transformTags` Hardens Links in the Same Pass

External links get two protections without any author effort:

```ts
transformTags: {
  a: (tagName, attribs) => {
    const isExternal = /^https?:\/\//i.test(attribs.href ?? "");
    return {
      tagName,
      attribs: {
        ...attribs,
        ...(isExternal
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {}),
      },
    };
  },
}
```

Two birds, one stone:

- **Security:** `rel="noopener noreferrer"` severs `window.opener` — a linked site can't navigate *your* tab to a phishing clone.
- **UX:** `target="_blank"` keeps readers on the article instead of losing them to an external site.

The check is a simple regex on the href — internal links (`/tools/slowed-reverb`, `#anchor`) are untouched. Doing this as a *transform* rather than post-processing means it happens inside the sanitizer's own parse, so there's no second pass over the HTML and no chance of the transform itself being bypassed.

## Layer 4: The TOC Is Built From the Sanitized HTML

Here's the part that's easy to get subtly wrong. A table of contents needs heading IDs to anchor to — but those IDs must match what's *actually rendered*. If you generate the TOC from the raw content and sanitize afterward, the IDs can drift. So the TOC pass runs **after** sanitization, on the clean string:

```ts
const withHeadingIds = clean.replace(
  /<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi,
  (_match, tag, attrs, inner) => { /* ... */ }
);
```

For each `<h2>`/`<h3>` it:

1. **Extracts text** via `stripTags` — TOC entries are plain text, not HTML.
2. **Respects an existing `id`** if the author set one, otherwise **slugifies the heading text**.
3. **Deduplicates** with a `Map` — the second "## Setup" becomes `setup-2`, the third `setup-3`. Duplicate IDs are invalid HTML and break anchors.
4. **Pushes `{ id, text, level }`** to the TOC array *and* rewrites the tag with the final `id`.

Because the rewrite and the TOC push happen in the same callback, the anchor list and the rendered headings **cannot disagree**. That's the whole point of doing it in one pass.

## The Slugifier Deserves a Closer Look

`slugifyHeading` is twelve lines that handle the unglamorous cases:

```ts
text.toLowerCase()
  .normalize("NFKD")                    // decompose accents: é → e + ́
  .replace(/[\u0300-\u036f]/g, "")      // strip combining marks
  .replace(/[^a-z0-9\s-]/g, "")         // keep letters, digits, spaces, hyphens
  .trim()
  .replace(/[\s_]+/g, "-")              // spaces/underscores → hyphens
  .replace(/-+/g, "-")                  // collapse repeated hyphens
  .replace(/^-+|-+$/g, "");             // trim leading/trailing hyphens
```

The `NFKD` + combining-mark strip is what makes it work for Indonesian and other Latin-script languages — "Konfigurasi & Penggunaan" becomes `konfigurasi-penggunaan`, not `konfigurasi--penggunaan`. Without normalization you'd get percent-encoded mess or empty IDs on accented headings.

## What the Page Does With the Result

Back in `app/(main)/articles/[slug]/page.tsx`:

```ts
const { html, toc } = sanitizeArticleHtml(resolved.content);
```

- **`html`** goes into `<ArticleDetailContent>` and lands in `dangerouslySetInnerHTML` — safe now, because only allowlisted tags/attributes/schemes survived.
- **`toc`** renders as a `<nav>` card *above* the article — but only `toc.length >= 2`, so a two-heading stub doesn't get a pointless TOC box.
- H3 entries get `pl-4` indentation, giving the list visual hierarchy matching the document.

The same page also emits `BlogPosting` and `BreadcrumbList` JSON-LD — the sanitized content feeds SEO metadata too, so clean HTML matters beyond security.

## Honest Trade-Offs

- **The TOC pass is regex, not a parser.** It works because the input was *just* sanitized to a known tag set — `<h2>` can't hide inside a `<script>` anymore. If you reuse this function on arbitrary HTML, parse properly instead.
- **`h4` gets an `id` attribute but no TOC entry** — deliberate: four heading levels is deep enough that H4s are implementation details, not navigation.
- **`img` has no `loading` attribute allowed** — images inside articles can't be lazy-loaded via attribute. For a handful of cover/inline images this hasn't mattered; a future improvement could allow `loading="lazy"`.
- **Sanitization runs per-request.** For a blog with modest traffic this is fine; a high-traffic site would cache the result per article version.

## Closing

The pattern here is worth stealing for any user-generated or imported HTML: **sanitize at the boundary, derive everything else from the clean version.** The allowlist decides what's allowed, the scheme check decides what's linkable, the transform hardens what remains — and the TOC is generated from the same sanitized string it annotates, so the navigation and the content are structurally incapable of disagreeing. One function, one pass, no trust required.
