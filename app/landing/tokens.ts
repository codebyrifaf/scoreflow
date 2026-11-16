/**
 * The landing page's shared design tokens (Milestone 40).
 *
 * These used to live as private consts at the top of `app/page.tsx`. M40 split the
 * page's bigger visual sections into their own files (SetupStrip, PlatformRow,
 * ProofCards, GatingCompare) to keep `page.tsx` readable — and the moment more than
 * one file needed "the container width", the constants had to come somewhere shared.
 *
 * A route file (`page.tsx`) is the wrong place to import *from*, so they live here.
 * Plain strings, no dependencies: safe in both server and client components.
 */

/** The page's column: one width, one gutter, everywhere. */
export const CONTAINER = "mx-auto w-full max-w-5xl px-6";

/** Vertical rhythm for a top-level section. */
export const SECTION = "py-24 sm:py-32 lg:py-36";

/** The navy primary button (the brand colour): 1px lift on hover, gentle press. */
export const BTN_DARK =
  "inline-flex items-center justify-center rounded-full bg-brand px-7 py-3 text-[15px] font-medium text-white transition-all duration-150 hover:-translate-y-px hover:bg-brand-deep hover:shadow-[0_12px_30px_-12px_rgba(11,46,92,0.55)] active:scale-[0.98]";

/** The outlined secondary button. */
export const BTN_LIGHT =
  "inline-flex items-center justify-center rounded-full border border-[#CBD5E1] bg-white px-7 py-3 text-[15px] font-medium text-[#0F172A] transition-all duration-150 hover:-translate-y-px hover:border-brand hover:text-brand active:scale-[0.98]";

/** Days of free trial. Quoted in the hero, the pricing cards and the close. */
export const TRIAL_DAYS = 14;

/**
 * The promise under the hero headline — AND the site description that Google shows
 * in search results and WhatsApp/LinkedIn show on a shared link (app/layout.tsx).
 * One string used in both places, so the page and its description can never drift
 * apart. Worded by the owner; keep it word-for-word.
 */
export const SITE_PROMISE =
  "Understand your customers and your restaurant's performance in one place. ScoreFlow connects customer ratings with real time data to uncover insights, highlight problems and help you make smarter business decisions.";
