import hljs from "highlight.js/lib/common";

// Syntax highlighting untuk blok <pre><code> pada HTML artikel.
// Dijalankan di server SETELAH sanitizeArticleHtml — span hljs-*
// yang dihasilkan tidak melewati sanitize-html, jadi aman.

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

function decodeEntities(text: string): string {
  return text.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (match, entity) => {
    if (entity.startsWith("#")) {
      const isHex = entity[1] === "x" || entity[1] === "X";
      const code = Number.parseInt(
        entity.slice(isHex ? 2 : 1),
        isHex ? 16 : 10
      );
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    return NAMED_ENTITIES[entity] ?? match;
  });
}


// Alias bahasa yang tidak dikenal highlight.js atau memakai nama lain.
const LANGUAGE_ALIASES: Record<string, string> = {
  js: "javascript",
  jsx: "javascript",
  ts: "typescript",
  tsx: "typescript",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  yml: "yaml",
  md: "markdown",
  py: "python",
  cs: "csharp",
  "c++": "cpp",
  plaintext: "plaintext",
  text: "plaintext",
};

export function highlightCodeBlocks(html: string): string {
  return html.replace(
    /<pre><code([^>]*)>([\s\S]*?)<\/code><\/pre>/g,
    (match, attrs: string, codeHtml: string) => {
      const langToken = attrs.match(/language-([\w#+-]+)/)?.[1];
      const lang = langToken
        ? (LANGUAGE_ALIASES[langToken.toLowerCase()] ?? langToken.toLowerCase())
        : null;
      const code = decodeEntities(codeHtml);

      // Blok tanpa bahasa (konten lama / codeBlock TipTap tanpa
      // language) tetap diwarnai lewat auto-detect supaya tidak
      // monoton — kebanyakan <pre><code> memang berisi kode.
      const highlighted =
        lang && hljs.getLanguage(lang)
          ? hljs.highlight(code, { language: lang, ignoreIllegals: true })
              .value
          : hljs.highlightAuto(code).value;

      const classAttr = langToken
        ? ` class="language-${langToken} hljs"`
        : ' class="hljs"';
      return `<pre><code${classAttr}>${highlighted}</code></pre>`;
    }
  );
}
