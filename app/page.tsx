/**
 * Landing page (M15; rewritten as a real marketing page in M23; re-pitched in M40)
 * — served at `/`.
 *
 * Design brief unchanged: premium, restrained, Apple in spirit. The wordmark IS the
 * logo. No icons, no emoji. Colour is the brand navy & teal (globals.css): navy on the
 * calls to action and inside the product screens, slate on white everywhere else. And **no fake
 * testimonials, logos or invented stats** — there are no customers yet, and
 * fabricated proof would destroy the trust the page is trying to build. (The example
 * numbers inside the product mocks are plainly a screenshot of an example, and are
 * internally consistent; they are not a claim about anyone's results.)
 *
 * ── What M40 fixed ───────────────────────────────────────────────────────────
 * The product grew enormously between M24 and M39; the page didn't. It was still
 * selling the M23 product, and in two places it argued AGAINST our own features:
 *
 *   • The story said "no QR to squint at" — while M30 had made the printable QR kit
 *     the flagship way to go live with no hardware. The page was rubbishing its own
 *     best answer to "is this a hassle to set up?".
 *   • The hero sold NFC chips ("tapping a chip on the table"), i.e. a purchase, as
 *     the way in.
 *   • The product invites guests to FOUR platforms (M29); every word on the page
 *     said "Google". Tripadvisor, Yelp and Zomato were invisible.
 *   • The two things that actually close and RETAIN a sale — the review-click ROI
 *     ("12 of the 47 guests we invited tapped through") and the win-back contact
 *     capture — appeared nowhere at all.
 *
 * The fix deliberately did NOT add four more sections: a longer page is the exact
 * failure mode here. Two short sections were added (SetupStrip, PlatformRow), one was
 * rebuilt to carry the missing proof (ProofCards), and the wordiest one was cut down
 * to a single picture (GatingCompare). More proof, less prose, same length.
 *
 * ── Square, in three sentences and no new section ────────────────────────────
 * The till link is what makes the dish-level promise believable, and the page was
 * hiding it behind "if your till can send us each order" — the vaguest line here,
 * guarding the best claim. Square is named in the three places a reader decides
 * something: the dish FAQ (is this real?), the setup strip (is this a project?) and
 * the price list (is it included?).
 *
 * Deliberately NOT a fourth section. The mistake M40 fixed was the page growing, and
 * a Square banner would push the compliance differentiator and the prices further
 * down for the many owners who don't use Square.
 *
 * ⚠️ Text only, never Square's logo — using someone's trademark on a marketing page
 * is their call to give, and we haven't asked.
 *
 * ── The pitch ────────────────────────────────────────────────────────────────
 * One idea, repeated: **you find out while they're still at the table.** Everything
 * else (setup, platforms, compliance, the trial) is support for that.
 *
 * Shape: hero → pinned scroll story → setting up (nothing to buy) → what you get
 *        (the proof) → where the reviews land → compliance (the differentiator)
 *        → pricing → FAQ (objections) → close.
 */

import Link from "next/link";
import SiteNav from "./SiteNav";
import Reveal from "./Reveal";
import HeroPhone from "./HeroPhone";
import ScrollStory from "./ScrollStory";
import SetupStrip from "./landing/SetupStrip";
import PlatformRow from "./landing/PlatformRow";
import ProofCards from "./landing/ProofCards";
import GatingCompare from "./landing/GatingCompare";
import { CONTAINER, SECTION, BTN_DARK, BTN_LIGHT, TRIAL_DAYS, SITE_PROMISE } from "./landing/tokens";
import BrandLogo from "./BrandLogo";
import { appUrl } from "@/lib/app-url";
import { qrMatrix } from "@/lib/qr";

/**
 * TEMPORARILY HIDDEN, at the owner's request: the "We never hide your review link"
 * comparison section (a gating tool vs ScoreFlow). Nothing is deleted — the section
 * lives on unchanged in landing/GatingCompare.tsx. To bring it back, set this to
 * `true`; it reappears in its old place, between "Send Reviews Where They Matter"
 * and the pricing.
 */
const SHOW_GATING_COMPARE = false;

/**
 * ⚠️ PLACEHOLDER PRICING. These are illustrative numbers for a UK market, not a
 * decision. Change them here; nothing in the app reads them (billing is recorded by
 * the operator, see /operator).
 */
const PRICE_SINGLE = 29;
const PRICE_PER_EXTRA_SITE = 25;

/** One pricing card. */
function PriceCard({
  name,
  price,
  unit,
  blurb,
  points,
  featured,
}: {
  name: string;
  price: string;
  unit: string;
  blurb: string;
  points: string[];
  featured?: boolean;
}) {
  return (
    // ⚠️ `h-full` is what keeps the two cards the SAME height. Each card carries a
    // different number of feature lines (the single plan lists six, the group plan
    // five), so left to itself each sizes to its own content and they end up
    // mismatched (measured: 491px vs 455px). The grid row already stretches to the
    // taller card; `h-full` makes the shorter card fill that row, and `mt-auto` on
    // the button (below) pins both CTAs to a common baseline.
    <div
      className={`flex h-full flex-col rounded-3xl p-8 ${
        featured
          ? // The featured card stays SOLID brand navy. Glass on the card you most
            // want read would be a strange thing to do — it needs to be the most
            // legible object on the page, not the most decorative.
            "bg-brand text-white shadow-[0_24px_60px_-20px_rgba(11,46,92,0.55)]"
          : "glass text-[#0F172A]"
      }`}
    >
      <p
        className={`text-[15px] font-semibold ${
          featured ? "text-white" : "text-[#0F172A]"
        }`}
      >
        {name}
      </p>
      <p
        className={`mt-1 text-[14px] leading-relaxed ${
          featured ? "text-white/60" : "text-[#64748B]"
        }`}
      >
        {blurb}
      </p>

      <div className="mt-7 flex items-baseline gap-1.5">
        <span className="text-[44px] font-semibold leading-none tracking-[-0.03em]">
          {price}
        </span>
        <span
          className={`text-[14px] ${featured ? "text-white/60" : "text-[#64748B]"}`}
        >
          {unit}
        </span>
      </div>

      <ul className="mt-7 flex flex-col gap-2.5">
        {points.map((p) => (
          <li
            key={p}
            className={`text-[14px] leading-relaxed ${
              featured ? "text-white/80" : "text-[#334155]"
            }`}
          >
            {p}
          </li>
        ))}
      </ul>

      {/* `mt-auto` pushes the CTA to the bottom of the (now equal-height) card, so
          both buttons align even when one card has fewer feature lines. */}
      <div className="mt-auto pt-8">
        <Link
          href="/signup"
          className={
            featured
              ? "inline-flex w-full items-center justify-center rounded-full bg-white px-7 py-3 text-[15px] font-medium text-brand transition-all duration-150 hover:-translate-y-px active:scale-[0.98]"
              : `w-full ${BTN_LIGHT}`
          }
        >
          Start {TRIAL_DAYS} days free
        </Link>
      </div>
    </div>
  );
}

/**
 * One FAQ entry — a native <details>, so it works with no JavaScript.
 *
 * The answer is a <div>, not a <p>, so an answer can be several paragraphs: pass
 * plain text for one, or a few <p> elements for more (they're spaced apart).
 * A <p> can't contain another <p> — that's invalid HTML, and React would complain.
 */
function Faq({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <details className="group border-b border-[#CBD5E1] py-6">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[17px] font-medium text-[#0F172A] marker:hidden">
        {q}
        <span className="flex-none text-[#94A3B8] transition-transform duration-200 group-open:rotate-45">
          +
        </span>
      </summary>
      <div className="mt-4 max-w-2xl space-y-3 text-[15px] leading-relaxed text-[#64748B]">
        {children}
      </div>
    </details>
  );
}

export default function Home() {
  /**
   * The QR shown on the specimen table card in the setup strip.
   *
   * REAL, not decorative: it's the same `qrMatrix()` the print kit uses, and it
   * genuinely resolves — a fake QR on the page of the company whose whole pitch is
   * "we're the honest tool" would be a very cheap thing to be caught doing, and
   * anyone with a camera can check in two seconds.
   *
   * It encodes /signup, so scanning it from a desktop hands the trial to your phone.
   * The strip says so in plain words underneath. This is a server component and
   * `qrMatrix` is synchronous, so the matrix is computed once at build.
   */
  const signupQr = qrMatrix(`${appUrl()}/signup`);

  return (
    <div className="font-system min-h-dvh w-full bg-white text-[#0F172A] antialiased">
      <SiteNav />

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-32 pb-24 sm:pt-40 sm:pb-32">
        {/* The colour the frosted nav picks up as you scroll over it. Decorative
            only — see `.ambient` in globals.css. */}
        <div className="ambient" aria-hidden="true" />

        <div className={`relative z-10 ${CONTAINER} text-center`}>
          <p
            className="animate-rise text-[14px] font-medium text-[#64748B]"
            style={{ "--rise-delay": "0ms" } as React.CSSProperties}
          >
            For restaurants
          </p>

          {/* The whole product in one line: you hear about it while you can still
              do something about it. */}
          {/* MOBILE SIZE IS DELIBERATE (30px, not 40px). At 40px the line "Hear it at
              the table." needs ~410px, but a 375px phone leaves only 327px of content
              width — so it wrapped in the middle of the phrase, and `leading-[1.05]`
              (beautiful at 68px, far too tight at 40px) made the wrapped lines collide.
              30px lets each line land intact even on the narrowest phone still in use.
              `sm:` restores the desktop values exactly. */}
          <h1
            className="animate-rise mx-auto mt-4 max-w-3xl text-[30px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#0F172A] sm:text-[60px] sm:leading-[1.05] lg:text-[68px]"
            style={{ "--rise-delay": "90ms" } as React.CSSProperties}
          >
            Hear it at the table.
            <br />
            {/* The one place both brand colours meet: navy fading into the logo's teal. */}
            <span className="bg-linear-to-r from-brand to-aqua-600 bg-clip-text text-transparent">
              Not on Google.
            </span>
          </h1>

          {/* The promise under the headline: ScoreFlow as ONE place to understand both
              the customers and the restaurant's performance. (It used to describe the
              mechanics — "Guests scan the card on the table…".) The text lives in
              landing/tokens.ts, shared with the site description in app/layout.tsx
              (what Google and shared links show), so the two always match. */}
          <p
            className="animate-rise mx-auto mt-6 max-w-xl text-[18px] leading-relaxed text-[#64748B] sm:text-[19px]"
            style={{ "--rise-delay": "180ms" } as React.CSSProperties}
          >
            {SITE_PROMISE}
          </p>

          {/* On a phone these stack: a full-width primary button (a proper thumb
              target, and the standard mobile pattern) with the secondary link beneath.
              `sm:` puts them back on one row exactly as they are today. */}
          <div
            className="animate-rise mt-8 flex flex-col items-center justify-center gap-5 sm:mt-9 sm:flex-row sm:flex-wrap sm:gap-6"
            style={{ "--rise-delay": "270ms" } as React.CSSProperties}
          >
            <Link href="/signup" className={`w-full sm:w-auto ${BTN_DARK}`}>
              Start {TRIAL_DAYS} days free
            </Link>
            <Link
              href="#story"
              className="link-underline text-[15px] font-medium text-[#0F172A]"
            >
              See how it works&nbsp;›
            </Link>
          </div>

          {/* Four honest, scannable facts — the closest thing to "social proof" this
              page is entitled to. Every one of them is a property of the product, not
              an invented statistic.

              ⚠️ MOBILE: as one long line it wrapped mid-phrase ("Ten seconds per /
              guest") with a middot stranded at the break — cramped and untidy. So each
              fact is a `whitespace-nowrap` span, and the run is split into two pairs by
              a break that ONLY exists on mobile (`<br className="sm:hidden" />`), with
              the middot between the pairs shown on desktop only. Result: two clean
              centred lines on a phone, and the exact same single line on `sm:` up. */}
          <p
            className="animate-rise mt-7 text-[13px] text-[#94A3B8]"
            style={{ "--rise-delay": "360ms" } as React.CSSProperties}
          >
            <span className="whitespace-nowrap">Live tonight</span>
            <span aria-hidden="true">&nbsp;·&nbsp;</span>
            <span className="whitespace-nowrap">Nothing to buy</span>
            <span className="hidden sm:inline" aria-hidden="true">
              &nbsp;·&nbsp;
            </span>
            <br className="sm:hidden" />
            <span className="whitespace-nowrap">Ten seconds per guest</span>
            <span aria-hidden="true">&nbsp;·&nbsp;</span>
            <span className="whitespace-nowrap">{TRIAL_DAYS} days free</span>
          </p>

          <div className="mt-16 sm:mt-20">
            <HeroPhone />
          </div>
        </div>
      </section>

      {/* ── The pinned scroll story ──────────────────────────────────────── */}
      <div id="story" className="scroll-mt-0">
        <ScrollStory />
      </div>

      {/* ── Setting up: the objection that stops trials ───────────────────
          "Is this a hassle?" is the first thing an owner thinks, and until M30 the
          answer was genuinely yes (buy NFC chips, program them). Answer it in three
          pictures, early, before they can leave. */}
      <SetupStrip qr={signupQr} />

      {/* ── What you get: the proof ────────────────────────────────────────
          Carries the two features that close and retain a sale — the review-click
          ROI, and the win-back — which the page had never shown. */}
      <ProofCards />

      {/* ── Where the reviews land ─────────────────────────────────────────
          Four platforms, not just Google. Hands off into the compliance section. */}
      <PlatformRow />

      {/* ── Compliance: the differentiator ─────────────────────────────────
          Most tools in this category quietly gate reviews. Saying plainly that we
          don't is the strongest, most defensible thing we can claim — and it's the
          objection a savvy owner will raise anyway. Shown, now, rather than argued:
          the same 3/10 guest, on a gating tool and on us.
          ⚠️ Temporarily hidden — see SHOW_GATING_COMPARE at the top of this file. */}
      {SHOW_GATING_COMPARE && <GatingCompare />}

      {/* ── Pricing ───────────────────────────────────────────────────────── */}
      <section id="pricing" className={`relative overflow-hidden ${SECTION}`}>
        {/* Ambience again — without colour behind it, the glass price card would
            just be a white box with extra render cost. */}
        <div className="ambient" aria-hidden="true" />

        <div className={`relative z-10 ${CONTAINER}`}>
          <Reveal>
            <div className="text-center">
              <h2 className="text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] text-[#0F172A] sm:text-[44px]">
                One price. Everything included.
              </h2>
              <p className="mx-auto mt-5 max-w-lg text-[17px] leading-relaxed text-[#64748B]">
                No setup fees, no per-response charges or hidden extras. Every feature
                included, with the freedom to cancel anytime.
              </p>
            </div>
          </Reveal>

          <div className="mx-auto mt-14 grid max-w-3xl gap-6 sm:grid-cols-2">
            <Reveal>
              <PriceCard
                name="One restaurant"
                blurb="Everything, for a single venue."
                price={`£${PRICE_SINGLE}`}
                unit="/ month"
                points={[
                  "Unlimited guest feedback",
                  "Instant unhappy-guest alerts",
                  "Issue tracking and resolution",
                  // QR leads; NFC is the option — never imply hardware is required.
                  "Printable QR cards or NFC support",
                  "One-click Square integration",
                  "Google, Tripadvisor, Yelp and Zomato",
                  "Review click-through tracking",
                ]}
              />
            </Reveal>

            <Reveal delay={120}>
              <PriceCard
                featured
                name="Several locations"
                blurb="One account, every venue."
                price={`£${PRICE_PER_EXTRA_SITE}`}
                unit="/ month, per venue"
                points={[
                  "Everything included in one plan",
                  "Side-by-side venue comparisons",
                  "Individual manager logins",
                  "One daily group-wide summary",
                  "Venue-specific access for managers",
                ]}
              />
            </Reveal>
          </div>

          <Reveal delay={200}>
            <p className="mt-10 text-center text-[14px] text-[#64748B]">
              {TRIAL_DAYS} days free. Prices exclude VAT.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ── FAQ: kill the obvious objections ──────────────────────────────── */}
      <section className={`border-t border-[#CBD5E1] ${SECTION}`}>
        <div className={CONTAINER}>
          <Reveal>
            <h2 className="text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] text-[#0F172A] sm:text-[40px]">
              Reasonable questions
            </h2>
          </Reveal>

          <div className="mt-10 max-w-3xl">
            <Reveal>
              <Faq q="Does the guest need an app?">
                No. Guests scan the QR card or tap the NFC on the table and the form
                opens in their phone&apos;s browser. No downloads, no sign-ups. It
                takes around ten seconds.
              </Faq>
            </Reveal>
            <Reveal delay={60}>
              <Faq q="Which review sites can guests choose?">
                Google, Tripadvisor, Yelp and Zomato. Add the links you use in settings
                and leave out any you don&apos;t. Guests choose their preferred
                platform, making it easier for them to follow through.
              </Faq>
            </Reveal>
            <Reveal delay={110}>
              <Faq q="Can it tell me which dish people are unhappy about?">
                <p>
                  Yes — and that&apos;s where it gets really useful. Connect Square in
                  one click and import your menu. Guests enter the order number on
                  their receipt, linking their score to what they ordered.
                </p>
                <p>
                  Your dashboard shows which dishes are causing problems, not just that
                  someone was unhappy. Other tills can send orders directly too. No
                  extra questions for guests. No receipt? They can leave the code blank
                  and still access your menu.
                </p>
              </Faq>
            </Reveal>
            <Reveal delay={180}>
              <Faq q="Can ScoreFlow read my guests' feedback?">
                No. Your feedback is visible to you and the managers you invite —
                nobody else. ScoreFlow can see whether your account is active and how
                many responses you&apos;ve had, and that&apos;s all. Complete data
                privacy.
              </Faq>
            </Reveal>
            <Reveal delay={240}>
              <Faq q="How long does setup take?">
                Minutes, with no hardware to buy. Sign up, add your restaurant, add its
                tables, then print the built-in QR kit and stand a card on each table —
                that&apos;s it. Prefer tap-to-rate? Write each table&apos;s link onto an
                NFC chip instead. Add your review links once, in settings, and
                you&apos;re live. Running several sites? Add each one the same way.
              </Faq>
            </Reveal>
            <Reveal delay={300}>
              <Faq q="What happens when the trial ends?">
                Your dashboard pauses until you subscribe — but your guests&apos;
                feedback form keeps working, so the cards on your tables never stop.
                You can close your account and delete everything at any time.
              </Faq>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── Close ─────────────────────────────────────────────────────────── */}
      <section className={`bg-[#F1F5F9] ${SECTION}`}>
        <div className={`${CONTAINER} text-center`}>
          <Reveal>
            <h2 className="mx-auto max-w-2xl text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] text-[#0F172A] sm:text-[52px] sm:leading-[1.05]">
              Leave It At The Table.
            </h2>
            <p className="mx-auto mt-5 max-w-md text-[17px] leading-relaxed text-[#64748B]">
              {TRIAL_DAYS} days free. The next unhappy guest tells you instead of
              Google.
            </p>
            <div className="mt-9">
              <Link href="/signup" className={`w-full sm:w-auto ${BTN_DARK}`}>
                Start {TRIAL_DAYS} days free
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────────────── */}
      <footer className="border-t border-[#CBD5E1]">
        <div
          className={`${CONTAINER} flex flex-col items-center justify-between gap-4 py-10 sm:flex-row`}
        >
          <BrandLogo size="sm" />
          <span className="text-[13px] text-[#94A3B8]">
            © {new Date().getFullYear()} ScoreFlow
          </span>
          {/* flex-wrap lets the four links drop onto two lines on the very
              narrowest phones instead of running off the edge. */}
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link
              href="#pricing"
              className="link-underline text-[13px] font-medium text-[#64748B] transition-colors hover:text-[#0F172A]"
            >
              Pricing
            </Link>
            <Link
              href="/login"
              className="link-underline text-[13px] font-medium text-[#64748B] transition-colors hover:text-[#0F172A]"
            >
              Sign in
            </Link>
            {/* The legal pages — their wording is edited by the operator at
                /operator/legal, so no code change is needed to update them. */}
            <Link
              href="/terms"
              className="link-underline text-[13px] font-medium text-[#64748B] transition-colors hover:text-[#0F172A]"
            >
              Terms
            </Link>
            <Link
              href="/privacy"
              className="link-underline text-[13px] font-medium text-[#64748B] transition-colors hover:text-[#0F172A]"
            >
              Privacy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
