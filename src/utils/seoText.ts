// Helpers that turn post data into clean <title> and meta description text.
// Pure string work (no DOM), so they cost next to nothing in the Worker.

const NAMED_ENTITIES: Record<string, string> = {
  nbsp: " ",
  amp: "&",
  quot: '"',
  apos: "'",
  lt: "<",
  gt: ">",
  ndash: "–",
  mdash: "—",
  hellip: "…",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  naira: "₦",
};

export function decodeEntities(value: string) {
  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
    if (code[0] === "#") {
      const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : Number(code.slice(1));
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : " ";
    }
    return NAMED_ENTITIES[code.toLowerCase()] ?? whole;
  });
}

/** HTML fragment -> one line of plain text. */
export function plainText(value: unknown = "") {
  return decodeEntities(String(value ?? "").replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])(?=\s|$)/g, "$1")
    .trim();
}

const TRAILING_JUNK = /[\s,;:\-–—(/&]+$/;
// Words a cut should not end on ("... the highest and" reads broken).
const WEAK_ENDINGS = /\s+(a|an|and|as|at|by|for|from|in|into|of|on|or|the|to|with|vs\.?)$/i;

function cutAtWord(text: string, max: number) {
  let cut = text.slice(0, max + 1);
  const lastSpace = cut.lastIndexOf(" ");
  cut = lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : text.slice(0, max);
  let prev = "";
  while (prev !== cut) {
    prev = cut;
    cut = cut.replace(TRAILING_JUNK, "").replace(WEAK_ENDINGS, "");
  }
  return cut;
}

/**
 * A meta description of at most `max` characters. Ends on a full sentence when
 * one fits (at least `min` characters long); otherwise cuts at a word boundary
 * and adds an ellipsis. Text that already fits is returned untouched.
 */
export function metaDescription(source: string, { min = 110, max = 160 } = {}) {
  const text = plainText(source);
  if (text.length <= max) return text;

  const window = text.slice(0, max + 1);
  const sentenceEnd = /[.!?](?=["”’)]?\s)/g;
  let best = -1;
  for (let m = sentenceEnd.exec(window); m; m = sentenceEnd.exec(window)) {
    const end = m.index + 1;
    if (end <= max) best = end;
  }
  if (best >= min) return text.slice(0, best).trim();

  return withEllipsis(cutAtWord(text, max - 1));
}

// A cut that already ends a sentence needs no ellipsis.
const withEllipsis = (cut: string) => (/[.!?]["”’)]?$/.test(cut) ? cut : `${cut}…`);

const TITLE_SUFFIX = " | NaijUp";

/**
 * Value for Next's `title` metadata that keeps the final <title> around `max`
 * characters. Short headlines keep the " | NaijUp" suffix from the root layout's
 * template; longer ones drop it; very long ones are cut at a natural break
 * (": ", " - ", "?") or a word boundary. Only the <title> changes: og:title,
 * twitter:title and the H1 keep the full headline.
 */
export function seoTitle(title: string, max = 60): string | { absolute: string } {
  const clean = plainText(title);
  if (clean.length + TITLE_SUFFIX.length <= max) return clean;
  if (clean.length <= max) return { absolute: clean };

  // Prefer ending at a natural break that keeps most of the headline.
  const breaks = /([.?!](?=\s)|:|\s[-–—|]\s)/g;
  let best = -1;
  for (let m = breaks.exec(clean); m; m = breaks.exec(clean)) {
    const end = /^[.?!]$/.test(m[0]) ? m.index + 1 : m.index;
    if (end <= max && end >= max * 0.7) best = end;
  }
  if (best > 0) return { absolute: clean.slice(0, best).replace(TRAILING_JUNK, "") };

  return { absolute: withEllipsis(cutAtWord(clean, max - 1)) };
}
