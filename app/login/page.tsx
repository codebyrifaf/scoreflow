/**
 * Owner login page, served at `/login`.
 *
 * This is a SERVER component. If someone who's already logged in visits /login,
 * we send them straight to their own home (operator → /admin, brand owner →
 * /b/<slug>, branch manager → their dashboard) — no need to log in again.
 * Otherwise we render the interactive <LoginForm>.
 *
 * This page is PUBLIC — anyone can reach it. That's correct: it's how owners get
 * in. The protection lives on the dashboard, not here.
 */

import Link from "next/link";
import { redirect } from "next/navigation";
import BrandLogo, { BrandName } from "@/app/BrandLogo";
import { signedInHomeHref } from "@/lib/auth-guard";
import LoginForm from "./LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ verified?: string; reset?: string; email?: string }>;
}) {
  // Already signed in? Skip the form and send them to their own home (operator →
  // /admin, brand owner → /b/<slug>, branch manager → their dashboard).
  //
  // This is a DATABASE-backed check (M17), not just "does the cookie decode?".
  // That matters: a revoked session — e.g. straight after changing your own
  // password, which bumps tokenVersion — still has a perfectly valid-looking
  // cookie. If we trusted it here, we'd send the user to their dashboard, the
  // guard would bounce them back to /login, and they'd loop forever.
  const home = await signedInHomeHref();
  if (home && home !== "/login") {
    redirect(home);
  }

  // Friendly banners after finishing signup or a password reset.
  const sp = await searchParams;
  const justVerified = sp.verified === "1";
  const justReset = sp.reset === "1";
  const prefillEmail = sp.email ?? "";

  return (
    // Same premium white aesthetic as the customer feedback page.
    <main className="font-system relative flex min-h-dvh w-full flex-col items-center justify-center bg-white px-5 py-10 text-[#0F172A]">
      {/* Way back to the landing page: the same logo, in the same spot, as the
          landing page's top bar — the SF mark beside the two-tone name. Tapping a
          logo to go home is the convention everywhere, so no "‹" is needed. */}
      <header className="absolute inset-x-0 top-0">
        <nav className="mx-auto flex h-14 w-full max-w-5xl items-center px-6">
          <Link href="/" className="flex-none" aria-label="ScoreFlow home">
            <BrandLogo />
          </Link>
        </nav>
      </header>

      <div className="animate-card-in w-full max-w-[430px]">
        <header className="mb-8 text-center">
          {/* Generic heading — everyone signs in here. The name is in the logo's
              colours ("Score" navy, "Flow" teal-to-mint), like the landing page. */}
          <h1 className="text-3xl font-bold tracking-tight text-[#0F172A]">
            Sign in to <BrandName />
          </h1>
        </header>

        {(justVerified || justReset) && (
          <p className="mb-6 rounded-2xl bg-green-50 px-4 py-3 text-center text-sm font-medium text-green-700">
            {justVerified
              ? "Email verified — sign in to start your free trial."
              : "Password updated — sign in with your new password."}
          </p>
        )}

        <LoginForm defaultEmail={prefillEmail} />

        <p className="mt-6 text-center text-sm text-[#64748B]">
          New to ScoreFlow?{" "}
          <Link href="/signup" className="font-medium text-aqua-700 hover:underline">
            Get started
          </Link>
        </p>
      </div>
    </main>
  );
}
