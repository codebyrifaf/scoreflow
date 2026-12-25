"use client";

/**
 * Step 1 of self-serve signup (Milestone 20) — CLIENT component.
 * Collects email + password + the BUSINESS name; the server action validates it,
 * emails a code, and moves to the verify screen.
 *
 * ⚠️ The name asked for here is the ACCOUNT's (the company), not a venue's. Signup
 * no longer creates a restaurant — the customer adds their location(s) straight
 * afterwards. The hint under the field says so, because a one-restaurant owner who
 * types their restaurant name and then lands on "add your first location" needs to
 * know that's the flow working, not a mistake they made.
 */

import { useActionState } from "react";
import Link from "next/link";
import { requestSignup, type SignupState } from "./actions";
import PasswordInput from "@/app/PasswordInput";

const FIELD =
  "w-full rounded-2xl border border-[#E2E8F0] bg-white px-4 py-3.5 text-base text-[#0F172A] outline-none transition duration-200 placeholder:text-[#94A3B8] focus:border-aqua-600 focus:ring-4 focus:ring-aqua-500/25";
const LABEL = "text-sm font-medium text-[#0F172A]";

function FieldError({ message }: { message?: string }) {
  return message ? (
    <p className="text-sm font-medium text-red-600">{message}</p>
  ) : null;
}

export default function SignupForm() {
  const [state, action, pending] = useActionState<SignupState, FormData>(
    requestSignup,
    undefined
  );
  const errors = state && "errors" in state ? state.errors : {};
  // React resets the form after every submit, errors included, putting each field back
  // to its defaultValue — so these are what keep the typed details on screen. The
  // password box starts empty again on purpose; it's never sent back from the server.
  const values = state && "errors" in state ? state.values : undefined;

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="businessName" className={LABEL}>
          Your restaurant or business name
        </label>
        <input
          id="businessName"
          name="businessName"
          defaultValue={values?.businessName ?? ""}
          placeholder="e.g. Uncle Bobo's"
          className={FIELD}
        />
        <p className="text-sm text-[#64748B]">
          You&apos;ll add your location next — one, or as many as you run.
        </p>
        <FieldError message={errors.businessName} />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className={LABEL}>
          Your email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={values?.email ?? ""}
          placeholder="you@restaurant.com"
          className={FIELD}
        />
        <FieldError message={errors.email} />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className={LABEL}>
          Password{" "}
          <span className="font-normal text-[#94A3B8]">(at least 12 characters)</span>
        </label>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="new-password"
          className={FIELD}
        />
        <FieldError message={errors.password} />
      </div>

      <FieldError message={errors.form} />

      <button
        type="submit"
        disabled={pending}
        className="mt-1 w-full rounded-2xl bg-brand px-6 py-4 text-base font-semibold text-white shadow-sm transition-all duration-150 hover:bg-brand-deep active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#E2E8F0] disabled:text-[#94A3B8]"
      >
        {pending ? "Sending code…" : "Create account"}
      </button>

      {/* The legal pages open in a NEW TAB, so reading them doesn't throw away
          what's already been typed into this form. A privacy policy is something
          people are told about rather than "agree to", hence the wording. */}
      <p className="text-center text-[13px] leading-relaxed text-[#64748B]">
        By creating an account, you agree to our{" "}
        <Link
          href="/terms"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-aqua-700 hover:underline"
        >
          Terms &amp; Conditions
        </Link>{" "}
        and confirm you&apos;ve read our{" "}
        <Link
          href="/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-aqua-700 hover:underline"
        >
          Privacy Policy
        </Link>
        .
      </p>

      <p className="text-center text-sm text-[#64748B]">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-aqua-700 hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
