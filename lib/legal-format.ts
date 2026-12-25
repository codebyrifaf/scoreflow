/**
 * Pure text helpers for the legal pages — no database, no server-only code — so
 * they can run in the browser too (the operator editor's live preview) as well as
 * on the server (the public pages).
 */

/** A URL-safe id for a heading, e.g. "1. About these terms" → "about-these-terms". */
export function headingId(text: string): string {
  const id = text
    .toLowerCase()
    .replace(/^\s*\d+[a-z]?[.)]\s*/, "") // drop a leading "1." / "4A."
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return id || "section";
}

/** The common named character codes, e.g. "&amp;" → "&". */
const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

/**
 * A heading's visible text from its Markdown — what a visitor actually sees:
 * images go, links keep their words, the ** _ ` markers go, "\*" becomes "*",
 * and character codes like "&amp;" become "&". It has to match the rendered
 * heading's text, because both are turned into the same id.
 */
function plainHeading(markdown: string): string {
  return markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "") // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links → their words
    .replace(/(?<!\\)[*`]/g, "") // bold / italic / code markers (not escaped ones)
    // An underscore only marks italics at the edge of a word — "snake_case" keeps it.
    .replace(/(?<![\\a-z0-9])_+|(?<!\\)_+(?![a-z0-9])/gi, "")
    .replace(/\\([!-/:-@[-`{-~])/g, "$1") // "\*" → "*"
    .replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (code, name: string) => {
      if (name[0] !== "#") return ENTITIES[name.toLowerCase()] ?? code;
      const n = name[1].toLowerCase() === "x" ? parseInt(name.slice(2), 16) : Number(name.slice(1));
      return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : code;
    })
    .trim();
}

/**
 * The `## ` headings of a page, in order — the table of contents. Headings inside
 * fenced code blocks are ignored. Duplicate titles get "-2", "-3" (the renderer
 * uses the same rule), so every link jumps to the right place.
 */
export function tableOfContents(markdown: string): { id: string; text: string }[] {
  const out: { id: string; text: string }[] = [];
  const seen = new Map<string, number>();
  let inFence = false;
  for (const raw of markdown.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(raw)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = /^##\s+(.+?)\s*#*\s*$/.exec(raw);
    if (!m) continue;
    const text = plainHeading(m[1]);
    const base = headingId(text);
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    out.push({ id: n === 1 ? base : `${base}-${n}`, text });
  }
  return out;
}
