"use client";

/**
 * The customer feedback form (premium mobile-first redesign — Milestone 9).
 *
 * This is a CLIENT component (note the "use client" directive on the very first
 * line). It has to be, because it uses React state and click/typing handlers —
 * things that only run in the browser. The page that renders it
 * (`app/r/[slug]/feedback/page.tsx`) stays a SERVER component: it looks up the
 * restaurant by slug and passes the details down as props.
 *
 * The design is intentionally light-only, Apple-minimal, and tuned for phones
 * (360–430px).
 *
 * ⚠️ MILESTONE 23 removed the "review routing" this form used to do. Every diner
 * now sees the SAME Google review invite, whatever they scored. See the thank-you
 * screen below for why (short version: selectively inviting only happy customers is
 * review gating — against Google's policy, and a regulatory risk in the UK).
 */

import { useEffect, useState } from "react";
import type { FeedbackPayload } from "@/lib/types";
import { chipsForRating } from "@/lib/feedback-chips";
import type { ActiveReviewLink } from "@/lib/review-platforms";

/** The 10 rating values, [1, 2, 3, ... 10], built once so we can `.map()` over them. */
const RATINGS = Array.from({ length: 10 }, (_, i) => i + 1);

/** The four states the form can be in, which drive what we show on screen. */
type Status = "idle" | "submitting" | "success" | "error";

/** Props the server page passes in — all about which restaurant this is for. */
interface FeedbackFormProps {
  /** URL slug, e.g. "fucco". Sent to the API so the server knows the restaurant. */
  slug: string;
  /** Display name, e.g. "Fucco". */
  restaurantName: string;
  /**
   * The review platforms this restaurant has actually set (Milestone 29) — one logo
   * tile each, all equal weight, in a fixed order.
   *
   * EMPTY means the owner has set no review link at all, and we then render nothing:
   * no heading, no tiles. That's the M18 rule — a button that goes nowhere is worse
   * than no button, because the diner believes they've reviewed you and the owner
   * never finds out they haven't.
   */
  reviewLinks: ActiveReviewLink[];
  /**
   * The "positive experience" line (1–10). It sets the TONE only — which chips we
   * offer and how the thank-you is worded.
   *
   * ⚠️ It does NOT decide who is invited to leave a Google review. Every diner gets
   * the same invite (M23 — see the thank-you screen below for why).
   */
  positiveThreshold: number;
  /** Table number from the URL (`?table=`), or null if not provided. */
  table: string | null;
  /**
   * The brand's uploaded logo as a small data: URL (Milestone 26), or `null` to
   * fall back to the first-initial disc. Set by the account owner in Settings; it
   * shows on every branch's feedback page so the form looks like the restaurant's.
   */
  logoUrl: string | null;
  /**
   * True when this branch's till is SQUARE (Square integration, step 3). Square
   * receipts carry a 4-character code with letters in it ("zfdZ"), so the field
   * opens a full keyboard rather than a numbers-only pad, and says where the code
   * is. Other tills print plain order numbers, where the number pad is kinder.
   */
  receiptCodes: boolean;
}

// ── Shared style tokens (kept here so every field/screen stays consistent) ────
/** Full clean WHITE screen — no card, no grey background, no shadow. The phone
 *  screen itself is the surface; content just sits on it with comfy padding.
 *  (Form is top-aligned so a tall form never clips; short "thank-you" screens
 *  add `justify-center` to sit in the middle.) */
const PAGE_CLASS =
  "font-system flex min-h-dvh w-full flex-col items-center bg-white px-5 py-10 text-[#0F172A]";
/** Centres the content column and fades it in on load (no card styling). */
const CARD_CLASS = "animate-card-in w-full max-w-[430px]";
/** Text inputs / textarea: rounded, light border, soft brand focus ring. */
const FIELD_CLASS =
  "w-full rounded-2xl border border-[#E2E8F0] bg-white px-4 py-3.5 text-base text-[#0F172A] outline-none transition duration-200 placeholder:text-[#94A3B8] focus:border-aqua-600 focus:ring-4 focus:ring-aqua-500/25";
/** Primary full-width button (brand accent) with a gentle press animation. */
const PRIMARY_BTN_CLASS =
  "w-full rounded-2xl bg-brand px-6 py-4 text-base font-semibold text-white shadow-sm transition-all duration-150 hover:bg-brand-deep active:scale-[0.98]";

/**
 * The brand mark at the top of the form (Milestone 26).
 *
 * If the account owner has uploaded a logo, we show that (contained in a rounded
 * square so it's never cropped or stretched). Otherwise we fall back to the
 * restaurant's first initial on a brand-color disc — so a form with no logo still
 * looks finished. The `logoUrl` is a `data:` URL, which our CSP permits for images.
 */
function BrandLogo({ name, logoUrl }: { name: string; logoUrl: string | null }) {
  if (logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- data: URL, not a remote asset
      <img
        src={logoUrl}
        alt={name}
        className="h-16 w-16 rounded-2xl border border-[#E2E8F0] bg-white object-contain p-1 shadow-sm"
      />
    );
  }
  return (
    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand text-3xl font-semibold text-white shadow-sm">
      {name.charAt(0)}
    </div>
  );
}

export default function FeedbackForm({
  slug,
  restaurantName,
  reviewLinks,
  positiveThreshold,
  table,
  logoUrl,
  receiptCodes,
}: FeedbackFormProps) {
  // ── Form state ────────────────────────────────────────────────────────────
  const [orderNumber, setOrderNumber] = useState("");
  const [rating, setRating] = useState(0); // 0 means "nothing selected yet"
  const [comment, setComment] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  // Optional win-back contact (M24) — offered to an unhappy diner so the restaurant
  // can reach out. Both optional.
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  // After a successful submit, the API returns the new feedback's id. We use it to
  // build a review link that attributes the click back to this diner (M24).
  const [feedbackId, setFeedbackId] = useState<number | null>(null);
  // Honeypot: a field humans never see. Real users leave it empty; bots that
  // auto-fill every input trip it, and the server rejects the submission.
  const [website, setWebsite] = useState("");

  // Whether this diner is unhappy — drives the win-back contact prompt below.
  const isUnhappy = rating > 0 && rating < positiveThreshold;

  // ── The quick-tap chips ─────────────────────────────────────────────────────
  //
  // These used to be six hardcoded strings, identical for every restaurant on the
  // platform. Now they come from the server, which knows two things this component
  // can't: what this restaurant serves, and — if their till is connected — what was
  // actually in the order number this diner just typed. So an unhappy diner who
  // ordered a burger is offered "Burger was dry" rather than "Food was cold".
  //
  // ⚠️ THE DINER IS ASKED NOTHING EXTRA for this. No dish picker, no second
  // question. The order number they were already typing is the whole input.
  //
  // The generic chips are DERIVED, not stored — they're a pure function of the
  // rating, so there is always something tappable the instant a rating is picked.
  // Only the server's answer lives in state, tagged with the request it belongs
  // to. That tag is what makes this safe: when the diner changes their rating or
  // edits the order number, the stored answer no longer matches and we fall back
  // to the generic set automatically, with no effect needed to reset it — and a
  // slow response for a rating they've since changed can never overwrite the
  // current one.
  const genericChips = chipsForRating(rating, positiveThreshold);
  const chipKey = `${rating}|${orderNumber.trim()}`;
  const [fetched, setFetched] = useState<{ key: string; chips: string[] } | null>(
    null
  );
  const chips =
    rating === 0 ? [] : fetched?.key === chipKey ? fetched.chips : genericChips;

  useEffect(() => {
    if (rating === 0) return;

    const controller = new AbortController();
    const params = new URLSearchParams({
      slug,
      rating: String(rating),
      order: orderNumber.trim(),
    });

    // Wait for a pause before asking. This used to fire on every keystroke, so
    // typing "1042" asked the server about orders 1, 10, 104 and 1042 — four
    // lookups for one diner, three of them for orders that weren't theirs. The
    // generic chips are on screen the whole time, so the pause costs nothing.
    const timer = setTimeout(() => {
      fetch(`/api/feedback/chips?${params}`, { signal: controller.signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { chips?: string[] } | null) => {
          if (!data?.chips?.length) return;
          setFetched({ key: chipKey, chips: data.chips });
          // Drop a selected tag that's no longer on offer, so the UI never shows a
          // chip as selected that isn't there. The API re-applies this rule
          // server-side regardless — this is presentation, not enforcement.
          setSelectedTags((prev) => prev.filter((t) => data.chips!.includes(t)));
        })
        .catch(() => {
          // Swallowed on purpose: the generic chips are already on screen. A diner
          // must never see a broken form because a lookup failed.
        });
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
    // Re-fetch when the rating changes (a different band) or the order number does
    // (a different order means different dishes).
  }, [rating, orderNumber, slug, chipKey]);

  /** Pick a rating. The effect above refreshes the chips for the new band. */
  function selectRating(value: number) {
    setRating(value);
  }

  /** Toggle a chip on/off. */
  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  /** Handle the form submit: validate, POST to the API, then show a result. */
  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault(); // stop the browser from doing a full-page reload

    // Client-side validation. The server double-checks this too (never trust
    // the browser alone), but catching it here gives instant feedback.
    if (rating === 0) {
      setErrorMessage("Please tap a rating from 1 to 10.");
      return;
    }
    // The order number / receipt code is OPTIONAL — deliberately no check here. A
    // guest who tapped "no receipt" must still be able to tell the restaurant how
    // it went; without a code they simply get menu-wide suggestions.

    setStatus("submitting");
    setErrorMessage("");

    // The customer's input (see lib/types.ts) plus the restaurant `slug` so the
    // server can resolve WHICH restaurant this feedback belongs to.
    const payload: FeedbackPayload & { slug: string } = {
      slug,
      table,
      orderNumber: orderNumber.trim(),
      rating,
      comment: comment.trim(),
      tags: selectedTags,
      // Only send contact when it was actually offered (unhappy path).
      contactName: isUnhappy ? contactName.trim() : "",
      contactPhone: isUnhappy ? contactPhone.trim() : "",
    };

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, website }),
      });

      if (!res.ok) {
        // Try to surface the server's error message if it sent one.
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Something went wrong.");
      }

      // Keep the new feedback's id for the review link (M24).
      const data = (await res.json().catch(() => null)) as { id?: number } | null;
      setFeedbackId(typeof data?.id === "number" ? data.id : null);
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error ? err.message : "Something went wrong."
      );
    }
  }

  // ── Thank-you screen (shown after a successful submit) ─────────────────────
  //
  // ╔═══════════════════════════════════════════════════════════════════════════╗
  // ║  MILESTONE 23: NO MORE REVIEW GATING. EVERY DINER GETS THE SAME INVITE.   ║
  // ╚═══════════════════════════════════════════════════════════════════════════╝
  //
  // This screen used to fork on the rating: happy diners were shown the Google
  // review button, and unhappy ones were shown a private "sorry" screen with NO
  // review link at all. That is **review gating** — selectively soliciting positive
  // reviews — and it is:
  //   • against Google's review policy (they forbid selectively soliciting positive
  //     reviews or discouraging negative ones), and
  //   • a real regulatory risk now the product is sold in the UK, where consumer
  //     law treats misleading review practices seriously. We'd have been selling a
  //     tool that put OUR CUSTOMER in front of a regulator.
  //
  // So the fork is gone. There is now ONE screen. The Google button is identical —
  // same wording, same prominence, same position — no matter what someone scored.
  //
  // We keep the genuinely valuable half: an unhappy diner ALSO gets a sincere
  // acknowledgement that their feedback went straight to the team. That's service
  // recovery, not suppression — it adds a message, it doesn't take the invite away.
  // (The owner still gets alerted; see lib/notifications.ts.)
  if (status === "success") {
    // Only affects the WORDING of the thank-you, never who is invited to review.
    const wasDisappointing = rating < positiveThreshold;

    return (
      <main className={`${PAGE_CLASS} justify-center`}>
        <div className={`${CARD_CLASS} text-center`}>
          <div
            className={`mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full text-4xl ${
              wasDisappointing
                ? "bg-[#F1F5F9] text-[#64748B]"
                : "bg-green-50 text-green-600"
            }`}
          >
            ✓
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            {wasDisappointing ? "Thank you — we hear you" : "Thanks for your feedback!"}
          </h1>

          <p className="mt-2 text-[15px] leading-relaxed text-[#64748B]">
            {wasDisappointing
              ? `We're sorry your experience at ${restaurantName} fell short.`
              : `We really appreciate you taking the time to help ${restaurantName} improve.`}
          </p>

          {/* Service recovery for an unhappy diner — an ADDITIONAL reassurance, not a
              replacement for the review invite below. */}
          {wasDisappointing && (
            <p className="mt-4 rounded-2xl bg-[#F8FAFC] px-4 py-3 text-[14px] leading-relaxed text-[#334155]">
              What you told us has gone straight to the {restaurantName} team so they
              can put it right.
            </p>
          )}

          {/* THE REVIEW INVITE (M29) — offered to EVERYONE, identically.

              One logo tile per platform the restaurant has set, all the same weight:
              a diner recognises the mark and knows exactly where tapping it goes. If
              the owner set none, we render nothing at all — no heading, no empty box,
              and above all no dead button (the M18 lesson: a link that goes nowhere is
              worse than no link, because the diner thinks they've reviewed you and the
              owner never finds out they haven't).

              Each tile points at our own /go-review redirect, which records WHICH
              platform was tapped and then forwards them (M24/M29) — that's how the
              owner learns which platform is actually worth having. If we somehow never
              got a feedback id back, we fall straight through to the raw URL: the
              diner is never blocked by our analytics. */}
          {reviewLinks.length > 0 && (
            <div className="mt-8">
              <p className="text-[15px] font-semibold text-[#0F172A]">
                Leave a review
              </p>

              <div className="mt-4 flex flex-wrap items-start justify-center gap-3">
                {reviewLinks.map((link) => (
                  <a
                    key={link.platform}
                    href={
                      feedbackId
                        ? `/r/${slug}/go-review?f=${feedbackId}&p=${link.platform}`
                        : link.url
                    }
                    aria-label={`Leave a review on ${link.name}`}
                    className="flex w-[72px] flex-col items-center gap-1.5"
                  >
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E2E8F0] bg-white shadow-sm transition-all duration-150 hover:border-[#CBD5E1] hover:shadow-md active:scale-[0.96]">
                      {/* Local SVG — the CSP (M25) forbids remote images. The name is
                          spelled out below, so the image itself is decorative. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={link.logo}
                        alt=""
                        width={28}
                        height={28}
                        className="h-7 w-7 object-contain"
                      />
                    </span>
                    <span className="text-center text-[11px] font-medium leading-tight text-[#64748B]">
                      {link.name}
                    </span>
                  </a>
                ))}
              </div>

              <p className="mt-5 text-[13px] text-[#94A3B8]">
                Sharing your honest experience publicly is entirely up to you.
              </p>
            </div>
          )}
        </div>
      </main>
    );
  }

  // ── The feedback form itself ───────────────────────────────────────────────
  return (
    <main className={PAGE_CLASS}>
      <div className={CARD_CLASS}>
        {/* Header: brand logo + restaurant name + table chip */}
        <header className="mb-8 flex flex-col items-center gap-3 text-center">
          <BrandLogo name={restaurantName} logoUrl={logoUrl} />
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            {restaurantName}
          </h1>
          {table ? (
            <span className="rounded-full border border-[#E2E8F0] px-3 py-1 text-sm font-medium text-[#64748B]">
              Table {table}
            </span>
          ) : (
            // Shown when someone opens the page without a ?table= in the URL.
            <span className="rounded-full border border-[#E2E8F0] px-3 py-1 text-sm font-medium text-[#94A3B8]">
              Table not set
            </span>
          )}
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-7">
          {/* Honeypot — hidden off-screen; humans never fill it, bots often do. */}
          <div
            aria-hidden
            className="pointer-events-none absolute left-[-9999px] h-0 w-0 overflow-hidden opacity-0"
          >
            <label htmlFor="website">Website</label>
            <input
              id="website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          {/* Order number ---------------------------------------------------- */}
          <div className="flex flex-col gap-2">
            <label
              htmlFor="orderNumber"
              className="text-sm font-medium text-[#0F172A]"
            >
              {receiptCodes ? "Receipt code" : "Order number"}{" "}
              <span className="font-normal text-[#94A3B8]">(optional)</span>
            </label>
            <input
              id="orderNumber"
              type="text"
              // Square codes mix letters and digits ("zfdZ"): a numbers-only pad
              // would make them impossible to type. Capitals and look-alikes
              // (l / I / 1, O / 0) don't matter — the server ignores them — so the
              // keyboard opening in capitals is harmless and easier to read back.
              inputMode={receiptCodes ? "text" : "numeric"}
              autoCapitalize={receiptCodes ? "characters" : undefined}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              aria-describedby={receiptCodes ? "orderNumberHint" : undefined}
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder={receiptCodes ? "e.g. 7GK2" : "e.g. 1042"}
              className={FIELD_CLASS}
            />
            {receiptCodes && (
              <p id="orderNumberHint" className="text-xs text-[#64748B]">
                The 4-character code at the bottom of your receipt — it tells us
                exactly what you had. No receipt? Just leave it blank.
              </p>
            )}
          </div>

          {/* Rating 1–10 ----------------------------------------------------- */}
          <div className="flex flex-col gap-3">
            <span className="text-base font-semibold text-[#0F172A]">
              How was your meal?
            </span>
            {/* Two rows of 5 large, thumb-friendly, square buttons. */}
            <div className="grid grid-cols-5 gap-2.5">
              {RATINGS.map((value) => {
                const selected = rating === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => selectRating(value)}
                    aria-pressed={selected}
                    aria-label={`Rate ${value} out of 10`}
                    className={`flex aspect-square min-h-11 items-center justify-center rounded-2xl text-lg font-semibold transition-all duration-200 ease-out ${
                      selected
                        ? "scale-105 bg-brand text-white shadow-md shadow-brand/25"
                        : "bg-[#F1F5F9] text-[#0F172A] hover:bg-[#E2E8F0] active:scale-95"
                    }`}
                  >
                    {value}
                  </button>
                );
              })}
            </div>
            {/* Scale hints: "Poor" under the first button, "Great" under the last. */}
            <div className="flex justify-between px-1 text-xs font-medium text-[#64748B]">
              <span>Poor</span>
              <span>Great</span>
            </div>
          </div>

          {/* Quick-tap chips (appear once a rating is chosen) ---------------- */}
          {chips.length > 0 && (
            <div className="flex flex-col gap-3">
              <span className="text-base font-semibold text-[#0F172A]">
                {rating >= positiveThreshold
                  ? "What did you love?"
                  : "What could be better?"}{" "}
                <span className="font-normal text-[#94A3B8]">(optional)</span>
              </span>
              <div className="flex flex-wrap gap-2">
                {chips.map((chip) => {
                  const on = selectedTags.includes(chip);
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => toggleTag(chip)}
                      aria-pressed={on}
                      className={`min-h-11 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ease-out ${
                        on
                          ? "bg-brand text-white shadow-sm shadow-brand/25"
                          : "bg-[#F1F5F9] text-[#0F172A] hover:bg-[#E2E8F0] active:scale-95"
                      }`}
                    >
                      {chip}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Optional comment ------------------------------------------------ */}
          <div className="flex flex-col gap-2">
            <label
              htmlFor="comment"
              className="text-sm font-medium text-[#0F172A]"
            >
              Comment{" "}
              <span className="font-normal text-[#94A3B8]">(optional)</span>
            </label>
            <textarea
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell us anything you'd like…"
              rows={3}
              className={`${FIELD_CLASS} resize-none`}
            />
          </div>

          {/* Win-back contact (M24) — shown only to an UNHAPPY diner. This is the
              restaurant's chance to reach out and fix it before it becomes a public
              one-star. Entirely optional; most people skip it, and that's fine. */}
          {isUnhappy && (
            <div className="flex flex-col gap-3 rounded-2xl bg-[#F8FAFC] p-4">
              <div>
                <p className="text-sm font-semibold text-[#0F172A]">
                  Want the team to make it right?
                </p>
                <p className="mt-0.5 text-sm text-[#64748B]">
                  Leave your details and {restaurantName} will be in touch. Optional.
                </p>
              </div>
              <input
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Your name"
                autoComplete="name"
                maxLength={80}
                className={FIELD_CLASS}
              />
              <input
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="Phone number"
                autoComplete="tel"
                inputMode="tel"
                maxLength={40}
                className={FIELD_CLASS}
              />
            </div>
          )}

          {/* Validation / server error message ------------------------------- */}
          {errorMessage && (
            <p role="alert" className="text-sm font-medium text-red-600">
              {errorMessage}
            </p>
          )}

          {/* Submit button --------------------------------------------------- */}
          <button
            type="submit"
            // Disabled while the request is in flight, or until a rating is chosen.
            disabled={status === "submitting" || rating === 0}
            className={`${PRIMARY_BTN_CLASS} disabled:cursor-not-allowed disabled:bg-[#E2E8F0] disabled:text-[#94A3B8] disabled:shadow-none disabled:active:scale-100`}
          >
            {status === "submitting" ? "Submitting…" : "Submit feedback"}
          </button>
        </form>

        {/* Privacy link for the guest. A plain <a> in a NEW TAB on purpose: the
            diner may be half-way through the form, and reading the policy must
            never wipe their rating or comment. The policy wording itself is edited
            by the operator at /operator/legal — no code change needed. */}
        <p className="mt-6 text-center text-xs text-[#94A3B8]">
          <a
            href="/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-2 transition-colors hover:text-[#64748B] hover:underline"
          >
            Privacy policy
          </a>
        </p>
      </div>
    </main>
  );
}
