// Post text is stored as Editor.js HTML and rendered with dangerouslySetInnerHTML,
// so anything an author saves runs in every reader's browser. The backend cleans
// content on save; this is the second line of defence for what is already stored.
//
// Deliberately tiny (no DOM, no dependency) so it runs cheaply in the Cloudflare
// Worker as well as the browser. Only simple inline formatting tags survive;
// every other tag is escaped and shown as text, never executed.

const SIMPLE_TAGS = new Set([
  "b", "strong", "i", "em", "u", "s", "code", "mark", "span", "sub", "sup", "br",
]);

const TAG_RE = /<[^>]*>/g;
const SIMPLE_OPEN_RE = /^<([a-z]+)(?:\s+class="([\w\s-]*)")?\s*\/?>$/i;
const CLOSE_RE = /^<\/([a-z]+)\s*>$/i;
const LINK_OPEN_RE = /^<a\s+([^>]*)>$/i;
const ATTR_RE = /([a-z-]+)\s*=\s*"([^"]*)"/gi;

const escapeText = (text: string) => text.replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Allows http(s), mailto, and same-site relative links. Rejects javascript:,
// data:, vbscript: and protocol-relative (//evil.example) URLs, including
// attempts hidden with entities or whitespace.
export function safeUrl(url: unknown): string | null {
  if (typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  const decoded = trimmed
    .replace(/&#x([0-9a-f]+);?/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&#(\d+);?/g, (_, d) => String.fromCharCode(Number(d)))
    .replace(/&colon;/gi, ":")
    .replace(/[\x00-\x20]/g, "");
  if (/^(https?:|mailto:)/i.test(decoded)) return trimmed;
  if (/^[/#?]/.test(decoded) && !decoded.startsWith("//")) return trimmed;
  return null;
}

function cleanLinkTag(attrs: string): string | null {
  let href: string | null = null;
  for (const [, name, value] of Array.from(attrs.matchAll(ATTR_RE))) {
    if (name.toLowerCase() === "href") href = safeUrl(value);
  }
  if (!href) return null;
  const external = /^https?:/i.test(href);
  return external
    ? `<a href="${href}" target="_blank" rel="noopener noreferrer nofollow">`
    : `<a href="${href}">`;
}

export function sanitizeInlineHtml(html: unknown): string {
  if (html === null || html === undefined) return "";
  const input = String(html);
  let out = "";
  let last = 0;

  for (const match of Array.from(input.matchAll(TAG_RE))) {
    const tag = match[0];
    const index = match.index ?? 0;
    out += escapeText(input.slice(last, index));
    last = index + tag.length;

    const open = tag.match(SIMPLE_OPEN_RE);
    if (open && SIMPLE_TAGS.has(open[1].toLowerCase())) {
      const name = open[1].toLowerCase();
      out += name === "br" ? "<br>" : open[2] ? `<${name} class="${open[2]}">` : `<${name}>`;
      continue;
    }

    const close = tag.match(CLOSE_RE);
    if (close && (SIMPLE_TAGS.has(close[1].toLowerCase()) || close[1].toLowerCase() === "a")) {
      if (close[1].toLowerCase() !== "br") out += `</${close[1].toLowerCase()}>`;
      continue;
    }

    const link = tag.match(LINK_OPEN_RE);
    const cleanLink = link ? cleanLinkTag(link[1]) : null;
    if (cleanLink) {
      out += cleanLink;
      continue;
    }

    out += escapeText(tag);
  }

  return out + escapeText(input.slice(last));
}

// JSON.stringify does not escape "</script>", so a post title containing it would
// close the JSON-LD <script> early and let the rest run as HTML.
const LINE_SEPARATOR = String.fromCharCode(0x2028);
const PARAGRAPH_SEPARATOR = String.fromCharCode(0x2029);

export function toJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .split(LINE_SEPARATOR).join("\\u2028")
    .split(PARAGRAPH_SEPARATOR).join("\\u2029");
}
