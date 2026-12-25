"use client";

/**
 * Brand logo uploader (Milestone 26) — CLIENT component.
 *
 * The account owner picks an image file; the BROWSER shrinks it to a small icon
 * (see logo-image.ts, shared with the dashboard's logo tile) and hands the server a
 * compact data: URL.
 *
 * ⚠️ Nothing here is trusted. `saveLogo` re-checks the size and MIME type on the
 * server (a hostile client could skip this component entirely), and only the
 * account owner is allowed to call it. This is purely the friendly path.
 */

import { useRef, useState, useTransition } from "react";
import { saveLogo } from "./actions";
import { ACCEPTED_LOGO_TYPES, logoFileProblem, resizeToDataUrl } from "./logo-image";

/** The rounded frame that previews the logo (or a placeholder initial). */
function Preview({ src, fallback }: { src: string | null; fallback: string }) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- data: URL, not a remote asset
      <img
        src={src}
        alt="Your logo"
        className="h-20 w-20 rounded-2xl border border-[#E2E8F0] bg-white object-contain p-1"
      />
    );
  }
  return (
    <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-brand text-4xl font-semibold text-white">
      {fallback}
    </div>
  );
}

export default function LogoUploader({
  slug,
  currentLogo,
  fallbackInitial,
}: {
  slug: string;
  currentLogo: string | null;
  /** First letter of the restaurant name — the placeholder when there's no logo. */
  fallbackInitial: string;
}) {
  const [logo, setLogo] = useState<string | null>(currentLogo);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  /** Send a data URL (or null to remove) to the server, and reflect the result. */
  function persist(dataUrl: string | null) {
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const result = await saveLogo(slug, dataUrl);
      if (result && "error" in result) {
        setError(result.error);
        return;
      }
      setLogo(dataUrl);
      setSaved(true);
    });
  }

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    // Let the same file be re-picked later (onChange won't fire otherwise).
    e.target.value = "";
    if (!file) return;

    setError(null);
    setSaved(false);

    const problem = logoFileProblem(file);
    if (problem) {
      setError(problem);
      return;
    }

    try {
      const dataUrl = await resizeToDataUrl(file);
      persist(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read that image.");
    }
  }

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
      <h2 className="text-lg font-semibold text-[#0F172A]">Your logo</h2>
      <p className="mt-1 text-sm text-[#64748B]">
        Displayed at the top of your feedback page, giving it your restaurant&apos;s
        look and feel. A square image works best.
      </p>

      <div className="mt-4 flex items-center gap-5">
        <Preview src={logo} fallback={fallbackInitial} />

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={isPending}
              className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-deep disabled:opacity-60"
            >
              {logo ? "Change logo" : "Upload logo"}
            </button>
            {logo && (
              <button
                type="button"
                onClick={() => persist(null)}
                disabled={isPending}
                className="rounded-xl border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#64748B] transition-colors hover:bg-[#F8FAFC] disabled:opacity-60"
              >
                Remove
              </button>
            )}
          </div>
          <p className="text-xs text-[#94A3B8]">PNG, JPG or WebP.</p>
        </div>

        {/* Hidden real input — the styled buttons above drive it. */}
        <input
          ref={fileRef}
          type="file"
          accept={ACCEPTED_LOGO_TYPES.join(",")}
          onChange={onPick}
          className="hidden"
        />
      </div>

      {isPending && (
        <p className="mt-3 text-sm text-[#64748B]">Saving…</p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-600">
          {error}
        </p>
      )}
      {saved && !isPending && !error && (
        <p className="mt-3 text-sm font-medium text-green-600">Saved.</p>
      )}
    </div>
  );
}
