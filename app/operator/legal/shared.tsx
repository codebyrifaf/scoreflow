/** Bits shared by the operator's legal pages (/operator/legal and /operator/legal/[slug]). */

import Link from "next/link";

export const PILL =
  "rounded-full border border-[#E2E8F0] px-3 py-1.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]";

/** Shown to anyone signed in who isn't the operator (same as the other operator pages). */
export function NotAuthorized({ homeHref }: { homeHref: string }) {
  return (
    <main className="font-system flex min-h-dvh w-full flex-col items-center justify-center gap-4 bg-white px-5 py-12 text-center text-[#0F172A]">
      <h1 className="text-2xl font-bold">Not authorized</h1>
      <p className="text-[#64748B]">This area is for ScoreFlow operators only.</p>
      <Link
        href={homeHref}
        className="mt-2 rounded-2xl bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-deep"
      >
        Go back
      </Link>
    </main>
  );
}
