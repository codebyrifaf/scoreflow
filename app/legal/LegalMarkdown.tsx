/**
 * Renders a legal page's Markdown — used by the public pages (/terms, /privacy) AND
 * the operator's live preview, so the preview is exactly what visitors will see.
 *
 * SAFE BY DESIGN: react-markdown never runs raw HTML — a pasted <script> or <img>
 * is shown as plain text instead (visible in the preview, so it gets noticed and
 * taken out) — and its default URL check strips `javascript:` and similar links.
 * The text is written by the operator, but this keeps a mistake — or a pasted
 * snippet from somewhere — from ever running code on a public page.
 *
 * `## ` headings get ids matching the table of contents (lib/legal-format.ts →
 * tableOfContents), so the contents links jump to the right section.
 *
 * No hooks, no "use client": it works on the server (public pages) and in the
 * browser (the editor's preview).
 */

import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { headingId } from "@/lib/legal-format";

// ── Heading ids ──────────────────────────────────────────────────────────────
// The bare minimum of the parsed-document shape (the "hast" tree) this file touches.
type TreeNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: TreeNode[];
};

/** All the words inside a node — "1. About **these** terms" → "1. About these terms". */
function textOf(node: TreeNode): string {
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(textOf).join("");
}

/**
 * A small plugin that gives every `## ` heading its id, in ONE pass over the parsed
 * document. Duplicate titles get "-2", "-3" — the same rule as tableOfContents().
 *
 * (Done here rather than while drawing the headings: React may draw a component
 * twice in development, and a counter bumped while drawing would then go wrong.)
 */
function rehypeHeadingIds() {
  return (tree: TreeNode) => {
    const seen = new Map<string, number>();
    const visit = (node: TreeNode) => {
      for (const child of node.children ?? []) {
        if (child.type !== "element") continue;
        // A heading that already has an id (the hidden "Footnotes" label) keeps it.
        if (child.tagName === "h2" && !child.properties?.id) {
          const base = headingId(textOf(child));
          const n = (seen.get(base) ?? 0) + 1;
          seen.set(base, n);
          child.properties = { ...child.properties, id: n === 1 ? base : `${base}-${n}` };
        }
        visit(child);
      }
    };
    visit(tree);
  };
}

const isExternal = (href: string) => /^https?:\/\//i.test(href);

/** Only the `aria-…` and `data-…` attributes from a props object (e.g. a footnote
 *  link's "Back to reference 1" label) — never anything else Markdown attaches. */
const ariaAndData = (props: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(props).filter(([k]) => k.startsWith("aria-") || k.startsWith("data-"))
  );

// Defined ONCE, outside the component: the editor's preview redraws on every
// keystroke, and stable components let React update the page instead of
// rebuilding every heading and paragraph from scratch each time.
//
// `id` is passed through where Markdown can create one (section headings, and the
// footnote links/items GFM makes from `[^1]`), so in-page links keep working —
// and links keep their aria-/data- attributes, so footnotes stay accessible.
const components: Components = {
  h2: ({ id, className, children }) =>
    // GFM's footnotes section starts with a screen-reader-only "Footnotes" label.
    className?.includes("sr-only") ? (
      <h2 id={id} className="sr-only">
        {children}
      </h2>
    ) : (
      <h2
        id={id}
        className="mt-12 scroll-mt-24 text-[22px] font-semibold tracking-[-0.01em] text-[#0F172A] first:mt-0 sm:text-[24px]"
      >
        {children}
      </h2>
    ),
  h3: ({ children }) => (
    <h3 className="mt-7 text-[17px] font-semibold text-[#0F172A]">{children}</h3>
  ),
  // A single `#` is treated as a section heading too, so a stray one still looks right.
  h1: ({ children }) => (
    <h2 className="mt-12 text-[22px] font-semibold text-[#0F172A] first:mt-0">{children}</h2>
  ),
  p: ({ children }) => (
    <p className="mt-4 text-[16px] leading-relaxed text-[#334155]">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="mt-4 list-disc space-y-2 pl-6 text-[16px] leading-relaxed text-[#334155] marker:text-[#94A3B8]">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mt-4 list-decimal space-y-2 pl-6 text-[16px] leading-relaxed text-[#334155] marker:text-[#94A3B8]">
      {children}
    </ol>
  ),
  li: ({ id, children }) => (
    <li id={id} className="pl-1">
      {children}
    </li>
  ),
  strong: ({ children }) => <strong className="font-semibold text-[#0F172A]">{children}</strong>,
  a: ({ href, id, children, ...rest }) => {
    const url = href ?? "";
    return (
      <a
        id={id}
        href={url}
        {...ariaAndData(rest)}
        className="font-medium text-aqua-700 underline underline-offset-2 hover:text-aqua-800"
        {...(isExternal(url) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  },
  blockquote: ({ children }) => (
    <blockquote className="mt-4 border-l-4 border-[#E2E8F0] pl-4 text-[#64748B]">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-10 border-[#E2E8F0]" />,
  code: ({ children }) => (
    <code className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[14px] text-[#0F172A]">
      {children}
    </code>
  ),
  // Tables scroll sideways inside their own box on a phone, rather than
  // stretching the whole page wider than the screen.
  table: ({ children }) => (
    <div className="mt-5 overflow-x-auto rounded-xl border border-[#E2E8F0]">
      <table className="w-full min-w-[480px] border-collapse text-left text-[15px]">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-[#F8FAFC]">{children}</thead>,
  th: ({ children }) => (
    <th className="border-b border-[#E2E8F0] px-4 py-3 font-semibold text-[#0F172A]">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-b border-[#F1F5F9] px-4 py-3 align-top text-[#334155]">
      {children}
    </td>
  ),
};

const remarkPlugins = [remarkGfm];
const rehypePlugins = [rehypeHeadingIds];

export default function LegalMarkdown({ markdown }: { markdown: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={remarkPlugins}
      rehypePlugins={rehypePlugins}
      components={components}
    >
      {markdown}
    </ReactMarkdown>
  );
}
