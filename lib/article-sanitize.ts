import sanitizeHtml from "sanitize-html";
import type { TocHeading } from "@/lib/articles";

const ALLOWED_TAGS = [
  "p",
  "h2",
  "h3",
  "h4",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "blockquote",
  "code",
  "pre",
  "strong",
  "em",
  "br",
  "hr",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
];

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

export function sanitizeArticleHtml(dirtyHtml: string): {
  html: string;
  toc: TocHeading[];
} {
  const clean = sanitizeHtml(dirtyHtml, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "width", "height"],
      code: ["class"],
      pre: ["class"],
      h2: ["id"],
      h3: ["id"],
      h4: ["id"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      a: (tagName, attribs) => {
        const href = attribs.href ?? "";
        const isExternal = /^https?:\/\//i.test(href);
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
    },
  });

  const toc: TocHeading[] = [];
  const usedIds = new Map<string, number>();

  const withHeadingIds = clean.replace(
    /<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi,
    (_match, tag: string, attrs: string, inner: string) => {
      const level = tag.toLowerCase() === "h2" ? 2 : 3;
      const text = stripTags(inner);
      if (!text) return `<${tag}${attrs}>${inner}</${tag}>`;

      const existingIdMatch = attrs.match(/\sid=["']([^"']+)["']/i);
      const baseId = existingIdMatch?.[1] || slugifyHeading(text) || "section";
      const count = usedIds.get(baseId) ?? 0;
      usedIds.set(baseId, count + 1);
      const finalId = count === 0 ? baseId : `${baseId}-${count + 1}`;

      toc.push({ id: finalId, text, level });

      const cleanAttrs = attrs.replace(/\sid=["'][^"']*["']/gi, "");
      return `<${tag}${cleanAttrs} id="${finalId}">${inner}</${tag}>`;
    }
  );

  return { html: withHeadingIds, toc };
}
