"use client";

/**
 * "Customise your cards" — the panel above the QR kit (ACCOUNT OWNER only; the
 * page shows a branch manager a one-line note instead). Never printed.
 *
 *   • Logo: add, change or remove it — the same logo as Settings → Logo and the
 *     dashboard (shared upload steps: ../../settings/useLogoUpload.ts).
 *   • Font: pick one from a fixed list; each option previews the restaurant's own
 *     name in that font. Saved straight away.
 *
 * Both are account-wide, so every location's cards match. After a save the server
 * redraws the cards below (revalidatePath), so the preview IS what will print.
 * Everything is re-checked on the server (saveLogo / saveCardFont).
 */

import { useRef, useState, useTransition } from "react";
import { saveCardFont } from "../../settings/actions";
import { ACCEPTED_LOGO_TYPES } from "../../settings/logo-image";
import { useLogoUpload } from "../../settings/useLogoUpload";

export interface FontOption {
  /** null = the standard ScoreFlow font. */
  id: string | null;
  label: string;
  note: string;
  /** The CSS class that draws text in this font. */
  className: string;
}

const BTN =
  "rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] disabled:opacity-60";

export default function CardCustomiser({
  slug,
  name,
  logo: initialLogo,
  fontId,
  fonts,
}: {
  slug: string;
  name: string;
  logo: string | null;
  fontId: string | null;
  fonts: FontOption[];
}) {
  const logo = useLogoUpload(slug, initialLogo);
  const fileRef = useRef<HTMLInputElement>(null);

  const [font, setFont] = useState<string | null>(fontId);
  const [fontError, setFontError] = useState<string | null>(null);
  const [fontSaved, setFontSaved] = useState(false);
  const [fontSaving, startFontSaving] = useTransition();

  function chooseFont(id: string | null) {
    if (id === font) return;
    const before = font;
    setFont(id); // show the choice at once…
    setFontError(null);
    setFontSaved(false);
    startFontSaving(async () => {
      const result = await saveCardFont(slug, id);
      if (result && "error" in result) {
        setFont(before); // …and put it back if the save was refused
        setFontError(result.error);
        return;
      }
      setFontSaved(true);
    });
  }

  const busy = logo.saving || fontSaving;

  return (
    <section className="print:hidden mb-6 rounded-2xl border border-[#E2E8F0] p-5">
      <h2 className="text-base font-semibold text-[#0F172A]">Customise your cards</h2>
      <p className="mt-1 text-sm text-[#64748B]">
        Your logo and font go on every card below — and on the cards for all your
        locations.
      </p>

      {/* Logo above Font (not side by side), so the font choices get the full width
          and their descriptions aren't cut short. */}
      <div className="mt-5 grid gap-6">
        {/* ── Logo ── */}
        <div>
          <p className="text-sm font-medium text-[#0F172A]">Logo</p>
          <div className="mt-2 flex items-center gap-3">
            {logo.logo ? (
              // eslint-disable-next-line @next/next/no-img-element -- data: URL, not a remote asset
              <img
                src={logo.logo}
                alt="Your logo"
                className="h-16 w-16 flex-none rounded-xl border border-[#E2E8F0] bg-white object-contain p-1"
              />
            ) : (
              <div className="flex h-16 w-16 flex-none items-center justify-center rounded-xl border-2 border-dashed border-[#CBD5E1] text-xs font-medium text-[#94A3B8]">
                No logo
              </div>
            )}
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={logo.saving}
                  className="rounded-xl bg-brand px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-deep disabled:opacity-60"
                >
                  {logo.logo ? "Change logo" : "Upload logo"}
                </button>
                {logo.logo && (
                  <button type="button" onClick={logo.remove} disabled={logo.saving} className={BTN}>
                    Remove
                  </button>
                )}
              </div>
              <p className="text-xs text-[#94A3B8]">PNG, JPG or WebP. Square works best.</p>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept={ACCEPTED_LOGO_TYPES.join(",")}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = ""; // so picking the same file again still works
                if (file) void logo.pick(file);
              }}
              className="hidden"
            />
          </div>
        </div>

        {/* ── Font ── */}
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#0F172A]">Font</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Card font">
            {fonts.map((f) => {
              const on = f.id === font;
              return (
                <button
                  key={f.id ?? "standard"}
                  type="button"
                  aria-pressed={on}
                  onClick={() => chooseFont(f.id)}
                  disabled={fontSaving}
                  className={`min-w-0 rounded-xl border px-3 py-2.5 text-left transition-colors disabled:cursor-wait ${
                    on
                      ? "border-brand bg-brand/5 ring-2 ring-brand"
                      : "border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]"
                  }`}
                >
                  {/* The restaurant's own name, drawn in this font. */}
                  <span className={`block truncate text-lg font-semibold text-[#0F172A] ${f.className}`}>
                    {name}
                  </span>
                  <span className="mt-0.5 block text-xs text-[#64748B]">
                    {f.label} · {f.note}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-4 min-h-5 text-sm" aria-live="polite">
        {busy ? (
          <span className="text-[#64748B]">Saving…</span>
        ) : logo.error || fontError ? (
          <span role="alert" className="font-medium text-red-600">
            {logo.error ?? fontError}
          </span>
        ) : logo.saved ? (
          <span className="font-medium text-green-600">Logo saved — the cards below are updated.</span>
        ) : fontSaved ? (
          <span className="font-medium text-green-600">Font saved — the cards below are updated.</span>
        ) : null}
      </div>
    </section>
  );
}
