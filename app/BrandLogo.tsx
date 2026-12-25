/**
 * The ScoreFlow logo for WHITE backgrounds: the SF mark beside the name.
 *
 *   • The mark is public/scoreflow-mark.png — the owner's own logo
 *     (public/scoreflow_logo.png) with its white "S" turned brand navy so it shows
 *     on white, the teal "F" untouched, and the empty margin trimmed.
 *   • The name is two-tone like the opening video: "Score" in navy, and "Flow" in
 *     the F's own teal-to-mint gradient (logo-teal → logo-mint, globals.css), so
 *     the word continues the mark's colour. (A logo is exempt from text-contrast
 *     rules; ordinary teal TEXT elsewhere uses the darker aqua-700.)
 *
 * Used in the top bar and footer of the landing page, and the top bar of the
 * sign-in and sign-up pages. On the navy opening screen and the app icons the
 * original white-S logo is used instead.
 */

import Image from "next/image";
import mark from "@/public/scoreflow-mark.png";

/**
 * Just the name, in the logo's two colours — "Score" navy, "Flow" teal-to-mint —
 * for putting the brand inside a sentence, e.g. the "Sign in to ScoreFlow"
 * heading. It takes its size and weight from the text around it. The logo below
 * uses it too, so the two can never drift apart.
 *
 * (No space between the two halves on purpose: it reads — and is read aloud — as
 * one word, and a line can never break in the middle of it.)
 */
export function BrandName() {
  return (
    <>
      <span className="text-brand">Score</span>
      <span className="bg-linear-to-r from-logo-teal to-logo-mint bg-clip-text text-transparent">
        Flow
      </span>
    </>
  );
}

export default function BrandLogo({
  size = "md",
  markOnlyOnTinyScreens = false,
}: {
  size?: "sm" | "md";
  /** Below 360px wide (iPhone SE-sized), show just the SF mark — the top bar
   *  hasn't room for the mark, the name AND both buttons without squashing them. */
  markOnlyOnTinyScreens?: boolean;
}) {
  const md = size === "md";
  return (
    <span className="inline-flex items-center gap-2">
      {/* Decorative (empty alt): the name beside it already says "ScoreFlow", and
          in the top bar the link carries its own label ("ScoreFlow home") — which
          still names it on tiny screens, where only this mark is shown. */}
      <Image
        src={mark}
        alt=""
        // Drawn at 28px (top bar) or 24px (footer) tall; these sizes let Next.js
        // send a small file instead of the full 322px original.
        width={md ? 40 : 34}
        height={md ? 28 : 24}
        loading="eager"
        className={md ? "h-7 w-auto" : "h-6 w-auto"}
      />
      <span
        className={`whitespace-nowrap font-semibold tracking-[-0.02em] ${md ? "text-[17px]" : "text-[15px]"} ${
          markOnlyOnTinyScreens ? "hidden min-[360px]:inline" : ""
        }`}
      >
        <BrandName />
      </span>
    </span>
  );
}
