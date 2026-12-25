"use client";

/**
 * The owner's settings form (Milestone 18) — CLIENT component.
 *
 * Everything a restaurant owner can now change WITHOUT phoning the operator.
 * The server action re-validates all of it (see actions.ts); nothing here is
 * trusted.
 *
 * It is FOUR Settings sections — Restaurant, Review links, Ratings, Notifications —
 * but ONE form with ONE Save button: the save action writes all of these fields
 * together. SettingsShell shows one section at a time, so the other three are
 * hidden (not removed), and their fields still go with every save.
 */

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { useSettingsSection } from "./SettingsShell";
import { FORM_SECTIONS, type SectionId } from "./sections";
import {
  saveSettings,
  checkEmailDelivery,
  type SettingsState,
  type EmailCheckState,
} from "./actions";
import { REVIEW_PLATFORMS, type ReviewPlatformDef } from "@/lib/review-platforms";
import { isValidReviewUrl } from "@/lib/review-url";

interface SettingsFormProps {
  slug: string;
  name: string;
  /** The four review links (M29). Empty string = not set = no tile for that platform. */
  googleReviewUrl: string;
  tripadvisorUrl: string;
  yelpUrl: string;
  zomatoUrl: string;
  /** Platform ids the operator has switched off (M39) — shown as a flag, hidden from diners. */
  blockedPlatforms: string[];
  positiveThreshold: number;
  alertThreshold: number;
  /** The signed-in person's own notification preferences. */
  alertsEnabled: boolean;
  digestEnabled: boolean;
  /** True for a brand owner — they oversee several branches, so the copy differs. */
  isBrandOwner: boolean;
  /** False while email has no provider wired up — we say so rather than lying. */
  emailConfigured: boolean;
}

/** Which section each field lives in — so a failed save can open the right one.
 *  (The ids match the inputs' `id`s, which is how the field then gets focused.) */
const FIELD_SECTION: Record<string, SectionId> = {
  name: "restaurant",
  googleReviewUrl: "reviews",
  tripadvisorUrl: "reviews",
  yelpUrl: "reviews",
  zomatoUrl: "reviews",
  positiveThreshold: "ratings",
  alertThreshold: "ratings",
};

const FIELD =
  "w-full rounded-2xl border border-[#E2E8F0] bg-white px-4 py-3.5 text-base text-[#0F172A] outline-none transition duration-200 placeholder:text-[#94A3B8] focus:border-aqua-600 focus:ring-4 focus:ring-aqua-500/25";
const LABEL = "text-sm font-medium text-[#0F172A]";
const HINT = "text-sm text-[#64748B]";
const CARD = "rounded-2xl border border-[#E2E8F0] bg-white p-5";

function FieldError({ message }: { message?: string }) {
  return message ? (
    <p role="alert" className="text-sm font-medium text-red-600">
      {message}
    </p>
  ) : null;
}

/** A labelled on/off switch. */
function Toggle({
  name,
  defaultChecked,
  title,
  description,
}: {
  name: string;
  defaultChecked: boolean;
  title: string;
  description: string;
}) {
  const [on, setOn] = useState(defaultChecked);
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4">
      <span className="min-w-0">
        <span className="block text-[15px] font-medium text-[#0F172A]">{title}</span>
        <span className={`mt-0.5 block ${HINT}`}>{description}</span>
      </span>
      {/* The real checkbox carries the value into the form post; the pill is the UI. */}
      <input
        type="checkbox"
        name={name}
        checked={on}
        onChange={(e) => setOn(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={`relative mt-1 h-6 w-11 flex-none rounded-full transition-colors duration-200 ${
          on ? "bg-brand" : "bg-[#E2E8F0]"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all duration-200 ${
            on ? "left-[22px]" : "left-0.5"
          }`}
        />
      </span>
    </label>
  );
}

/**
 * One review-link field (Milestone 29) — logo, input, and a "Test this link" escape
 * hatch.
 *
 * ── Why "Test this link" exists ──────────────────────────────────────────────
 * We can prove a link points at yelp.com. We CANNOT prove it points at *this*
 * restaurant rather than the one next door. An owner who pastes a neighbour's page
 * would silently send their diners to review someone else's venue, and nothing would
 * look broken. So we can't validate it away — we make it visible, and let the owner
 * see for themselves where the link actually lands.
 *
 * ── ⚠️ Why the link is GATED, and why that is not optional ───────────────────
 * This puts a user-typed string into an `href`. If an owner typed — or was talked
 * into pasting — `javascript:alert(document.cookie)`, clicking it would execute IN
 * OUR ORIGIN, inside their authenticated session: self-XSS, ending in session theft.
 *
 * So the anchor is only RENDERED when the typed value already passes
 * `isValidReviewUrl`, the very same allowlist the server enforces — which demands
 * `https:` and a known host. A `javascript:`/`data:` URL, or any off-allowlist domain,
 * simply never becomes a clickable element. Plus `rel="noopener"`, so the page we open
 * can't reach back through `window.opener`.
 */
function ReviewLinkField({
  platform,
  initial,
  error,
  blocked = false,
}: {
  platform: ReviewPlatformDef;
  initial: string;
  error?: string;
  /** Operator switched this platform off (M39) — flag it, it's hidden from diners. */
  blocked?: boolean;
}) {
  const [value, setValue] = useState(initial);
  const trimmed = value.trim();

  // THE GATE. Same function the server calls — see the note above.
  const safeToOpen = trimmed !== "" && isValidReviewUrl(platform.id, trimmed);
  const looksWrong = trimmed !== "" && !safeToOpen;

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={platform.field}
        className={`flex items-center gap-2 ${LABEL}`}
      >
        {/* Local SVG — the CSP forbids remote images. Decorative, so alt="". */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={platform.logo}
          alt=""
          width={20}
          height={20}
          className="h-5 w-5 flex-none object-contain"
        />
        {platform.name}
        <span className="font-normal text-[#94A3B8]">Optional</span>
      </label>

      <input
        id={platform.field}
        name={platform.field}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={platform.example}
        className={FIELD}
      />

      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className={HINT}>{platform.help}</p>

        {safeToOpen && (
          <a
            href={trimmed}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-none text-sm font-medium text-aqua-700 underline-offset-2 hover:underline"
          >
            Test this link ↗
          </a>
        )}
      </div>

      {/* Live nudge while typing. The server re-checks regardless; this just saves the
          owner a round-trip to find out they pasted the wrong thing. */}
      {looksWrong && (
        <p className="text-sm text-amber-700">
          That doesn&apos;t look like a {platform.name} link yet.
        </p>
      )}

      {/* The full URL, readable. An <input> visually truncates a long link, so an
          owner could never actually check what they'd pasted. Plain React text, so
          it's escaped and inert. */}
      {trimmed !== "" && (
        <p className="break-all text-xs text-[#94A3B8]">Goes to: {trimmed}</p>
      )}

      {/* Operator switched this off (M39) — the tile is hidden from diners until it's
          reviewed. Tell the owner plainly so it's not a silent mystery. */}
      {blocked && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          Turned off by ScoreFlow — this link isn&apos;t being shown to your guests
          right now (it may not point to your own page). Please contact support to have
          it reviewed.
        </p>
      )}

      <FieldError message={error} />
    </div>
  );
}

/**
 * "Check email delivery" — asks the provider, live, whether it will accept our mail.
 *
 * A button rather than something the page does on every load: signing in to the mail
 * provider takes a second or two, and nobody should wait for that just to read their
 * settings. It's the honest answer to "will my alerts actually arrive?".
 */
function EmailCheck({ slug }: { slug: string }) {
  const [result, setResult] = useState<EmailCheckState>(undefined);
  const [checking, startCheck] = useTransition();

  const MESSAGES: Record<string, { text: string; tone: string }> = {
    working: {
      text: "Email delivery is working — your alerts will arrive.",
      tone: "text-green-600",
    },
    refused: {
      text:
        "Our email provider is refusing to send right now, so alerts won't arrive. " +
        "Unhappy diners still show up in Needs attention on your dashboard.",
      tone: "text-red-600",
    },
    off: {
      text: "Email delivery isn't switched on yet.",
      tone: "text-amber-700",
    },
  };
  const shown =
    result && "status" in result
      ? MESSAGES[result.status]
      : result && "error" in result
        ? { text: result.error, tone: "text-red-600" }
        : null;

  return (
    <div className="mb-4">
      <button
        type="button" // never submits the settings form around it
        disabled={checking}
        onClick={() =>
          startCheck(async () => {
            setResult(undefined);
            try {
              setResult(await checkEmailDelivery(slug));
            } catch {
              setResult({ error: "Couldn't check email just now. Please try again." });
            }
          })
        }
        className="rounded-xl border border-[#E2E8F0] px-3 py-1.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:text-[#94A3B8]"
      >
        {checking ? "Checking…" : "Check email delivery"}
      </button>
      {shown && (
        <p role="status" className={`mt-2 text-sm font-medium ${shown.tone}`}>
          {shown.text}
        </p>
      )}
    </div>
  );
}

export default function SettingsForm(props: SettingsFormProps) {
  const boundSave = saveSettings.bind(null, props.slug);
  const [state, action, pending] = useActionState<SettingsState, FormData>(
    boundSave,
    undefined
  );
  const [saved, setSaved] = useState(false);

  // Show a brief "Saved" confirmation, then let it fade.
  //
  // Raising it is a plain reaction to the save finishing, so it's done while rendering
  // (React's "adjust state when a value changes"), not from an effect — an effect that
  // sets state immediately just causes a second render. Taking it down IS a timer, so
  // that part stays an effect.
  const [lastState, setLastState] = useState(state);
  if (state !== lastState) {
    setLastState(state);
    setSaved(!!state && "ok" in state);
  }
  useEffect(() => {
    if (!saved) return;
    const t = setTimeout(() => setSaved(false), 3000);
    return () => clearTimeout(t);
  }, [saved]);

  const errors = state && "errors" in state ? state.errors : {};

  // ── A failed save must never hide its own error ──────────────────────────────
  // The owner can press Save while looking at Ratings with a bad link sitting in
  // the (hidden) Review links section. So after a failed save, if the section on
  // screen has no error, open the first section that does — then put the cursor in
  // the field to fix.
  const { active, go } = useSettingsSection();
  const handledState = useRef(state);
  const fieldToFocus = useRef<string | null>(null);
  useEffect(() => {
    if (handledState.current === state) return; // only once per save
    handledState.current = state;
    if (!state || !("errors" in state)) return;
    const bad = Object.keys(state.errors).filter((field) => field in FIELD_SECTION);
    if (bad.some((field) => FIELD_SECTION[field] === active)) return; // already visible
    const target = FORM_SECTIONS.find((s) => bad.some((field) => FIELD_SECTION[field] === s));
    if (!target) return;
    fieldToFocus.current = bad.find((field) => FIELD_SECTION[field] === target) ?? null;
    go(target);
  }, [state, active, go]);
  useEffect(() => {
    if (!fieldToFocus.current) return;
    document.getElementById(fieldToFocus.current)?.focus();
    fieldToFocus.current = null;
  }, [active]);
  const show = (id: SectionId) => active === id;

  // Has the owner set ANY review link? Drives the "nobody is being invited anywhere"
  // warning. Checked across all four platforms — an owner who has deliberately chosen
  // Tripadvisor-only must not be nagged about Google.
  const hasAnyLink = REVIEW_PLATFORMS.some(
    (p) => (props[p.field] ?? "").trim() !== ""
  );

  return (
    // `noValidate`: the browser's own checks (the 1–10 number boxes) would silently
    // refuse to submit when the offending box is in a HIDDEN section — the owner
    // would press Save and nothing would happen. The server checks everything
    // anyway, and its errors open the right section (above).
    <form
      action={action}
      noValidate
      hidden={!FORM_SECTIONS.includes(active)}
      className="flex flex-col gap-6"
    >
      {/* ── Your restaurant ─────────────────────────────────────────────────── */}
      <section hidden={!show("restaurant")} className={CARD}>
        <h2 className="mb-4 text-lg font-semibold text-[#0F172A]">
          Your restaurant
        </h2>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="name" className={LABEL}>
              Restaurant name
            </label>
            <input
              id="name"
              name="name"
              defaultValue={props.name}
              className={FIELD}
            />
            <FieldError message={errors.name} />
          </div>

          {/* The slug is NOT editable, on purpose — see actions.ts. Say why, so the
              owner doesn't go hunting for it. */}
          <p className="rounded-xl bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#64748B]">
            Your feedback link is{" "}
            <span className="break-all font-mono text-[#0F172A]">
              /r/{props.slug}/feedback
            </span>
            . This can&apos;t be changed once set, as it&apos;s programmed onto your
            table&apos;s NFC chips. Changing it would stop existing chips from working.
          </p>

        </div>
      </section>

      {/* ── Review links (M29) ──────────────────────────────────────────────────
          Four platforms, all optional and independent. A link you set becomes a logo
          tile on your feedback page; one you leave blank shows nothing at all — never
          a dead button (the M18 silent-failure rule). */}
      <section hidden={!show("reviews")} className={CARD}>
        <h2 className="mb-1 text-lg font-semibold text-[#0F172A]">Review Links</h2>
        <p className={`mb-4 ${HINT}`}>
          Add the review platforms you want to use. Each link appears as a logo on your
          feedback page after guests submit their feedback. Platforms you leave blank
          won&apos;t appear.
        </p>

        {!hasAnyLink && (
          <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-900">
            <b>No review links added yet.</b> Guests aren&apos;t currently being invited
            to review you on any platform.
          </p>
        )}

        {/* ⚠️ Paste YOUR restaurant's page on each site. We check the link really
            belongs to that platform, but we can't tell whose restaurant it points at —
            so use "Test this link" and make sure it opens YOUR page. */}
        <p className="mb-5 rounded-xl bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#64748B]">
          Paste your restaurant&apos;s review link for each platform. We&apos;ll check
          it&apos;s a valid Google, Tripadvisor, Yelp or Zomato link, but not that it
          belongs to your business. Tap{" "}
          <b className="text-[#0F172A]">Test this link</b> to make sure it opens your
          restaurant&apos;s page.
        </p>

        <div className="flex flex-col gap-6">
          {REVIEW_PLATFORMS.map((platform) => (
            <ReviewLinkField
              key={platform.id}
              platform={platform}
              initial={props[platform.field] ?? ""}
              error={errors[platform.field]}
              blocked={props.blockedPlatforms.includes(platform.id)}
            />
          ))}
        </div>
      </section>

      {/* ── The two scores ──────────────────────────────────────────────────── */}
      <section hidden={!show("ratings")} className={CARD}>
        <h2 className="mb-1 text-lg font-semibold text-[#0F172A]">
          Ratings that matter
        </h2>
        <p className={`mb-4 ${HINT}`}>
          Two different jobs. Two different scores.
        </p>

        {/* Be upfront with the restaurant that we do NOT gate reviews. It's a
            selling point, and it's the honest thing to tell someone whose Google
            listing is on the line. */}
        <p className="mb-5 rounded-xl bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#64748B]">
          <b className="text-[#0F172A]">
            Every guest gets the same invitation to review you, regardless of their
            rating.
          </b>{" "}
          We never hide the review link from unhappy diners — showing it only to happy
          ones breaches Google&apos;s policy and UK review rules, and puts{" "}
          <i>your</i> listing at risk. Complaints still come straight to you, first.
        </p>

        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="positiveThreshold" className={LABEL}>
              Treat it as a good experience from
            </label>
            <input
              id="positiveThreshold"
              name="positiveThreshold"
              type="number"
              min={1}
              max={10}
              defaultValue={props.positiveThreshold}
              className={`${FIELD} max-w-28`}
            />
            <p className={HINT}>
              At this score or above we ask the guest <i>&ldquo;what did you
              love?&rdquo;</i>; below it, <i>&ldquo;what could be better?&rdquo;</i>.
              It only changes the question we ask — it does <b>not</b> change who is
              invited to leave a Google review.
            </p>
            <FieldError message={errors.positiveThreshold} />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="alertThreshold" className={LABEL}>
              Treat it as a complaint at
            </label>
            <input
              id="alertThreshold"
              name="alertThreshold"
              type="number"
              min={1}
              max={10}
              defaultValue={props.alertThreshold}
              className={`${FIELD} max-w-28`}
            />
            <p className={HINT}>
              A diner who rates this or <b>lower</b> is genuinely unhappy: they land
              in <b>Needs attention</b> on your dashboard and trigger an alert. Keep
              it low — set it too high and you&apos;ll be alerted about perfectly
              good meals.
            </p>
            <FieldError message={errors.alertThreshold} />
          </div>
        </div>
      </section>

      {/* ── Notifications (this person's own inbox) ─────────────────────────── */}
      <section hidden={!show("notifications")} className={CARD}>
        <h2 className="mb-1 text-lg font-semibold text-[#0F172A]">
          Your notifications
        </h2>
        <p className={`mb-4 ${HINT}`}>
          These settings are personal to you. Other branches manage their own
          notifications.
        </p>

        {!props.emailConfigured && (
          <p className="mb-4 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
            Email delivery isn&apos;t switched on yet, so nothing will actually land
            in your inbox for now. Unhappy diners still show up in{" "}
            <b>Needs attention</b> on your dashboard.
          </p>
        )}

        {/* ⚠️ The note above only knows whether an email provider is SET UP. It can't
            tell you the provider has started refusing us — which is exactly what
            happened for eight days while this screen looked perfectly healthy. This
            button asks the provider, and says what it answered. */}
        {props.emailConfigured && <EmailCheck slug={props.slug} />}

        <div className="flex flex-col gap-5">
          <Toggle
            name="alertsEnabled"
            defaultChecked={props.alertsEnabled}
            title="Instant unhappy-guest alerts"
            description={
              props.isBrandOwner
                ? "Get an email whenever a guest leaves a poor score, across all your branches. Off by default to avoid flooding your inbox."
                : "As it happens, so you can put it right before they leave."
            }
          />
          <Toggle
            name="digestEnabled"
            defaultChecked={props.digestEnabled}
            title="Daily summary"
            description={
              props.isBrandOwner
                ? "Get one daily email covering all your branches, with new feedback and any issues still unresolved."
                : "One email a day instead of an alert each time."
            }
          />
        </div>
      </section>

      <FieldError message={errors.form} />

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-2xl bg-brand px-6 py-3.5 text-base font-semibold text-white shadow-sm transition-all duration-150 hover:bg-brand-deep active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#E2E8F0] disabled:text-[#94A3B8]"
        >
          {pending ? "Saving…" : "Save changes"}
        </button>
        {saved && (
          <span role="status" className="text-sm font-medium text-green-600">
            Saved.
          </span>
        )}
      </div>
    </form>
  );
}
