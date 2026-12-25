"use client";

/**
 * The logo beside the restaurant's name at the top of the dashboard — CLIENT
 * component. `children` is the name + "Feedback dashboard" line (drawn by the page).
 *
 *   • ACCOUNT OWNER, no logo yet → a dashed "+ Logo" tile. Tap it, pick an image,
 *     and it's saved straight away — no trip to Settings needed.
 *   • ACCOUNT OWNER, logo set   → the logo; tap it to swap in a different one.
 *     (Removing it lives in Settings → Logo, with the bigger preview.)
 *   • BRANCH MANAGER            → the account's logo if there is one, otherwise just
 *     the name. They can't change it: the logo is brand-wide, shown at every
 *     location, so it's the account owner's call (M26).
 *
 * It's the SAME save as Settings → Logo: the shared upload steps
 * (../settings/useLogoUpload.ts) shrink the image in the browser, and `saveLogo`
 * re-checks on the server that this is the account owner and that the image is a
 * real, small PNG/JPG/WebP.
 */

import { useRef, type ReactNode } from "react";
import { ACCEPTED_LOGO_TYPES } from "../settings/logo-image";
import { useLogoUpload } from "../settings/useLogoUpload";

export default function HeaderLogo({
  slug,
  logo,
  canChange,
  children,
}: {
  slug: string;
  /** The account's logo (a small data: URL), or null. */
  logo: string | null;
  /** Only the account owner may change it. */
  canChange: boolean;
  children: ReactNode;
}) {
  const { logo: current, error, saved, saving, pick } = useLogoUpload(slug, logo);
  const fileRef = useRef<HTMLInputElement>(null);

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // so picking the same file again still works
    if (file) void pick(file);
  }

  const TILE = "flex h-12 w-12 flex-none items-center justify-center overflow-hidden rounded-xl";

  let tile: ReactNode = null;
  if (canChange) {
    tile = (
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        disabled={saving}
        aria-label={current ? "Change your logo" : "Add your logo"}
        title={current ? "Change your logo" : "Add your logo"}
        className={`${TILE} transition-all disabled:opacity-60 ${
          current
            ? "border border-[#E2E8F0] bg-white p-1 hover:border-[#CBD5E1] hover:shadow-sm"
            : "flex-col gap-0.5 border-2 border-dashed border-[#CBD5E1] text-[#64748B] hover:border-aqua-600 hover:text-aqua-700"
        }`}
      >
        {current ? (
          // eslint-disable-next-line @next/next/no-img-element -- data: URL, not a remote asset
          <img src={current} alt="" className="h-full w-full object-contain" />
        ) : (
          <>
            <span aria-hidden="true" className="text-lg leading-none">
              +
            </span>
            <span aria-hidden="true" className="text-[10px] font-semibold leading-none">
              Logo
            </span>
          </>
        )}
      </button>
    );
  } else if (current) {
    tile = (
      <span className={`${TILE} border border-[#E2E8F0] bg-white p-1`}>
        {/* Decorative: the name is right beside it. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- data: URL, not a remote asset */}
        <img src={current} alt="" className="h-full w-full object-contain" />
      </span>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-3">
      {tile}
      <div className="min-w-0">
        {children}
        {saving && <p className="mt-1 text-xs text-[#64748B]">Saving your logo…</p>}
        {saved && !saving && (
          <p role="status" className="mt-1 text-xs font-medium text-green-600">
            Logo saved — it&apos;s on your feedback page too.
          </p>
        )}
        {error && (
          <p role="alert" className="mt-1 text-xs font-medium text-red-600">
            {error}
          </p>
        )}
      </div>
      {canChange && (
        <input
          ref={fileRef}
          type="file"
          accept={ACCEPTED_LOGO_TYPES.join(",")}
          onChange={onPick}
          className="hidden"
        />
      )}
    </div>
  );
}
