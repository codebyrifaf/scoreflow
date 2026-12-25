"use client";

/**
 * The operator's editor for one legal page.
 *
 *   • a text box (Markdown) with buttons for the common formatting, so nobody has
 *     to remember the symbols;
 *   • a live preview, rendered by the SAME component as the public page — what you
 *     see is exactly what visitors get;
 *   • "Update the 'Last updated' date" — ticked for real changes, unticked for typos;
 *   • version history: load any earlier version back into the editor (it only goes
 *     live when saved), or reset to the original draft;
 *   • a warning before leaving with unsaved changes (closing the tab, refreshing,
 *     going Back, or the "Legal pages" link — the links in and out of this screen
 *     are ordinary page loads on purpose, because the browser's "leave this page?"
 *     check only runs on those).
 *
 * Everything is re-checked on the server (../actions.ts).
 */

import {
  memo,
  useActionState,
  useDeferredValue,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import LegalMarkdown from "@/app/legal/LegalMarkdown";
import { loadLegalVersionAction, saveLegalAction, type LegalSaveState } from "../actions";

/**
 * The preview, redrawn only when the text it's given changes. Paired with
 * useDeferredValue below, typing stays instant even on a long page: React updates
 * the text box first and redraws the preview a moment later.
 */
const Preview = memo(LegalMarkdown);

export interface VersionRow {
  id: number;
  savedBy: string;
  savedAtLabel: string;
  effectiveLabel: string;
  length: number;
}

const TOOL =
  "rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-[13px] font-medium text-[#0F172A] transition-colors hover:bg-[#F1F5F9]";

export default function LegalEditor({
  slug,
  title,
  initialBody,
  draftBody,
  effectiveLabel,
  versions,
  maxLength,
}: {
  slug: string;
  title: string;
  initialBody: string;
  /** The built-in first draft, for "Reset to the original draft". */
  draftBody: string;
  /** The page's current "Last updated" date, formatted. */
  effectiveLabel: string;
  versions: VersionRow[];
  maxLength: number;
}) {
  const [body, setBody] = useState(initialBody);
  // What the live page currently says — for a never-saved page, the draft it shows.
  // Opening the editor and leaving without typing must not count as "unsaved".
  const [savedBody, setSavedBody] = useState(initialBody);
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [note, setNote] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [loading, startLoading] = useTransition();
  const textRef = useRef<HTMLTextAreaElement>(null);
  const previewBody = useDeferredValue(body);

  const [state, action, saving] = useActionState<LegalSaveState, FormData>(
    async (prev, formData) => {
      const result = await saveLegalAction(slug, prev, formData);
      // Saved: the text that was SENT is now what the live page says. (Not `body` —
      // the operator may have kept typing while the save was on its way.)
      if (result && "ok" in result) {
        setSavedBody(String(formData.get("body") ?? ""));
        setNote(null);
      }
      return result;
    },
    undefined
  );

  const dirty = body !== savedBody;
  // Leaving with unsaved changes asks first (see the note at the top of the file).
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // ── Formatting buttons ─────────────────────────────────────────────────────
  /** Replace the selection with `replace(selected)`, then reselect the new text. */
  function edit(replace: (selected: string) => { text: string; select?: [number, number] }) {
    const el = textRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = body.slice(start, end);
    const { text, select } = replace(selected);
    const next = body.slice(0, start) + text + body.slice(end);
    setBody(next);
    requestAnimationFrame(() => {
      el.focus();
      const [a, b] = select ?? [0, text.length];
      el.setSelectionRange(start + a, start + b);
    });
  }
  /**
   * Put `prefix` at the start of every selected line (a heading or list). Blank
   * lines are left alone, and don't count — a numbered list goes 1, 2, 3 even with
   * gaps between the items.
   */
  function linePrefix(prefix: (n: number) => string, stripHeading = false) {
    const el = textRef.current;
    if (!el) return;
    // Widen the selection to whole lines.
    const lineStart = body.lastIndexOf("\n", el.selectionStart - 1) + 1;
    const nl = body.indexOf("\n", el.selectionEnd);
    const lineEnd = nl === -1 ? body.length : nl;
    const lines = body.slice(lineStart, lineEnd).split("\n");
    let n = 0;
    const changed = lines
      .map((l) => (stripHeading ? l.replace(/^#{1,6}\s+/, "") : l))
      .map((l) => (l.trim() === "" && lines.length > 1 ? l : prefix(n++) + l))
      .join("\n");
    const next = body.slice(0, lineStart) + changed + body.slice(lineEnd);
    setBody(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(lineStart, lineStart + changed.length);
    });
  }
  const wrap = (before: string, after: string, placeholder: string) =>
    edit((s) => {
      const inner = s || placeholder;
      return { text: before + inner + after, select: [before.length, before.length + inner.length] };
    });

  function loadVersion(v: VersionRow) {
    startLoading(async () => {
      const r = await loadLegalVersionAction(slug, v.id);
      if ("error" in r) {
        setNote(r.error);
        return;
      }
      setBody(r.body.trimEnd());
      setTab("edit");
      setNote(`The version saved ${v.savedAtLabel} is now in the editor. It isn't live until you press Save.`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // The last save's answer, while the editor still matches what was saved.
  const saved = state && "ok" in state && !dirty ? state : null;
  const tooLong = body.length > maxLength;

  return (
    <div>
      <form action={action}>
        {/* Phone/tablet: switch between writing and previewing. Laptop: side by side. */}
        <div className="mb-3 flex gap-2 lg:hidden" role="group" aria-label="Editor view">
          {(["edit", "preview"] as const).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={tab === t}
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                tab === t ? "bg-brand text-white" : "border border-[#E2E8F0] bg-white text-[#0F172A]"
              }`}
            >
              {t === "edit" ? "Edit" : "Preview"}
            </button>
          ))}
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {/* ── Editor ── */}
          <div className={tab === "edit" ? "" : "hidden lg:block"}>
            <div className="mb-2 flex flex-wrap gap-1.5" aria-label="Formatting">
              <button type="button" className={TOOL} onClick={() => linePrefix(() => "## ", true)}>
                Section heading
              </button>
              <button type="button" className={TOOL} onClick={() => linePrefix(() => "### ", true)}>
                Sub-heading
              </button>
              <button type="button" className={`${TOOL} font-bold`} onClick={() => wrap("**", "**", "bold text")}>
                Bold
              </button>
              <button type="button" className={TOOL} onClick={() => linePrefix(() => "- ")}>
                • List
              </button>
              <button type="button" className={TOOL} onClick={() => linePrefix((i) => `${i + 1}. `)}>
                1. List
              </button>
              <button
                type="button"
                className={TOOL}
                onClick={() =>
                  edit((s) => {
                    const label = s || "link text";
                    return { text: `[${label}](https://)`, select: [label.length + 3, label.length + 11] };
                  })
                }
              >
                Link
              </button>
            </div>
            <label htmlFor="legal-body" className="sr-only">
              {title} text
            </label>
            <textarea
              id="legal-body"
              ref={textRef}
              name="body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              spellCheck
              className="h-[60vh] min-h-80 w-full resize-y rounded-2xl border border-[#E2E8F0] bg-white p-4 font-mono text-[14px] leading-relaxed text-[#0F172A] outline-none focus:border-aqua-600 focus:ring-4 focus:ring-aqua-500/25"
            />
            <p className={`mt-1.5 text-xs ${tooLong ? "font-semibold text-red-600" : "text-[#94A3B8]"}`}>
              {body.length.toLocaleString("en-GB")} / {maxLength.toLocaleString("en-GB")} characters
            </p>
          </div>

          {/* ── Preview — the real public-page renderer ── */}
          <div className={tab === "preview" ? "" : "hidden lg:block"}>
            <p className="mb-2 text-sm font-medium text-[#64748B]">Preview — exactly how it will look</p>
            <div className="h-[60vh] min-h-80 overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white p-5 break-words">
              <Preview markdown={previewBody} />
            </div>
          </div>
        </div>

        {/* ── Save ── */}
        <div className="mt-5 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" name="bumpDate" defaultChecked className="mt-1 h-4 w-4 accent-brand" />
            <span className="text-sm text-[#334155]">
              <b className="text-[#0F172A]">This is a real change — update the &ldquo;Last updated&rdquo; date to today.</b>
              <span className="block text-[#64748B]">
                Untick for small fixes like typos. Currently shown: {effectiveLabel}.
              </span>
            </span>
          </label>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={saving || tooLong || !body.trim()}
              className="rounded-xl bg-brand px-5 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-brand-deep disabled:cursor-not-allowed disabled:bg-[#E2E8F0] disabled:text-[#94A3B8]"
            >
              {saving ? "Saving…" : "Save and publish"}
            </button>
            {dirty && !saving && <span className="text-sm text-amber-700">Unsaved changes</span>}
            {saved && (
              <span role="status" className="text-sm font-medium text-green-600">
                {saved.bumped
                  ? "Saved — the page is live, dated today."
                  : "Saved — the page is live (its date wasn't changed)."}{" "}
                <a href={`/${slug}`} target="_blank" rel="noopener noreferrer" className="underline">
                  View it ↗
                </a>
              </span>
            )}
            {state && "error" in state && (
              <span role="alert" className="text-sm font-medium text-red-600">
                {state.error}
              </span>
            )}
          </div>
          {note && (
            <p role="status" className="mt-3 rounded-lg bg-aqua-50 px-3 py-2 text-sm text-brand">
              {note}
            </p>
          )}
        </div>
      </form>

      {/* ── History ── */}
      <section className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
        <h2 className="text-lg font-semibold text-[#0F172A]">Version history</h2>
        <p className="mt-1 text-sm text-[#64748B]">
          Every save is kept. Load one into the editor to look at it or bring it back — it
          only goes live when you press Save.
        </p>
        {versions.length === 0 ? (
          <p className="mt-4 text-sm text-[#94A3B8]">No saved versions yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-[#F1F5F9]">
            {versions.map((v, i) => (
              <li key={v.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0 text-sm">
                  <p className="font-medium text-[#0F172A]">
                    {v.savedAtLabel}
                    {i === 0 && (
                      <span className="ml-2 rounded-full bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-700">
                        live now
                      </span>
                    )}
                  </p>
                  <p className="break-all text-[#64748B]">
                    by {v.savedBy} · dated {v.effectiveLabel} · {v.length.toLocaleString("en-GB")} characters
                  </p>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => loadVersion(v)}
                  className="flex-none rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] disabled:text-[#94A3B8]"
                >
                  Load into editor
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 border-t border-[#F1F5F9] pt-4">
          {confirmReset ? (
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="text-[#334155]">Replace the editor&apos;s text with the original first draft?</span>
              <button
                type="button"
                onClick={() => {
                  setBody(draftBody.trimEnd());
                  setConfirmReset(false);
                  setTab("edit");
                  setNote("The original first draft is now in the editor. It isn't live until you press Save.");
                }}
                className="rounded-lg bg-brand px-3 py-1.5 font-medium text-white hover:bg-brand-deep"
              >
                Yes, load the draft
              </button>
              <button type="button" onClick={() => setConfirmReset(false)} className="font-medium text-[#64748B] hover:text-[#0F172A]">
                Cancel
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirmReset(true)} className="text-sm font-medium text-aqua-700 hover:text-aqua-800">
              Reset to the original first draft
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
