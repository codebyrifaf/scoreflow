/**
 * The printable QR "starter kit" — `/r/[slug]/tables/print` (Milestone 30).
 *
 * THE feature that removes ScoreFlow's biggest setup barrier. Instead of buying and
 * programming NFC chips, an owner opens this page, hits Print / Save as PDF, and gets a
 * sheet of cut-out cards — one per table (or one general card, before any tables are
 * added) — each with a QR code that opens that table's feedback form. Print, cut,
 * place on tables, live in minutes.
 *
 * CUSTOMISING: the account owner can set the cards' logo and font right here (the
 * "Customise your cards" panel — never printed). Both are account-wide, so every
 * location's cards match.
 *
 * SECURITY: guarded by `requireDashboardAccess(slug)`, exactly like the tables page it
 * links from — owner-only, and the subscription-locked screen for a lapsed trial (they
 * can't manage tables then either, so the kit locking too is consistent). The QR codes
 * themselves only ever encode the PUBLIC feedback URL, so scanning keeps working even
 * when the owner's trial has lapsed — the same "diners are never punished" rule as NFC.
 *
 * PRINTING: no PDF library. It's a print-optimised web page; the browser's own dialog
 * (via <PrintButton>) does the rest. QR codes are inline SVG (see app/QrCode.tsx), so
 * nothing is fetched — fully inside the M25 CSP.
 */

import Link from "next/link";
import { notFound } from "next/navigation";
import { requireDashboardAccess } from "@/lib/auth-guard";
import { getRestaurantForFeedback } from "@/lib/restaurants";
import { getTablesForRestaurant } from "@/lib/tables";
import { feedbackUrl } from "@/lib/app-url";
import { qrMatrix } from "@/lib/qr";
import { getBrandFont } from "@/lib/brands";
import SubscriptionLocked from "@/app/SubscriptionLocked";
import QrCode from "@/app/QrCode";
import PrintButton from "./PrintButton";
import CardCustomiser, { type FontOption } from "./CardCustomiser";
import { CARD_FONTS, isCardFontId } from "./card-fonts";
import { CARD_FONT_CLASS } from "./card-font-faces";

/** The font choices, standard first, each with the class that draws it. */
const FONT_OPTIONS: FontOption[] = [
  { id: null, label: "Standard", note: "Clean & simple", className: "font-system" },
  ...CARD_FONTS.map((f) => ({ id: f.id, label: f.label, note: f.note, className: CARD_FONT_CLASS[f.id] })),
];

export const dynamic = "force-dynamic";

/** Same clean 403 the dashboard/tables pages use. */
function NotAuthorized({ homeHref }: { homeHref: string }) {
  return (
    <main className="font-system flex min-h-dvh w-full flex-col items-center justify-center gap-4 bg-white px-5 py-12 text-center text-[#0F172A]">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl text-red-600">
        ⛔
      </div>
      <h1 className="text-2xl font-bold text-[#0F172A]">Not authorized</h1>
      <p className="text-[#64748B]">
        You&apos;re signed in, but this kit isn&apos;t one you can print.
      </p>
      <Link
        href={homeHref}
        className="mt-2 rounded-2xl bg-brand px-6 py-3 font-semibold text-white transition-colors hover:bg-brand-deep"
      >
        Go back
      </Link>
    </main>
  );
}

/** One printable, cut-out card: branding, a QR, and its table label. */
function KitCard({
  matrix,
  name,
  logoUrl,
  fontClass,
  tableLabel,
}: {
  matrix: ReturnType<typeof qrMatrix>;
  name: string;
  logoUrl: string | null;
  /** The account's chosen card font (a CSS class), or null for the standard one. */
  fontClass: string | null;
  /** The table's name, or null for the general card (no tables yet). */
  tableLabel: string | null;
}) {
  return (
    <div
      className={`qr-card flex min-w-0 flex-col items-center gap-3 rounded-2xl border border-dashed border-[#CBD5E1] p-4 text-center sm:p-6 print:p-6 ${fontClass ?? ""}`}
    >
      {/* Brand: the logo (M26) if the owner set one, then the name — in the
          account's chosen font. */}
      {logoUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- data: URL, not remote
        <img
          src={logoUrl}
          alt=""
          className="h-14 w-14 rounded-xl border border-[#E2E8F0] object-contain p-1"
        />
      )}
      <div className="text-lg font-bold tracking-tight text-[#0F172A]">{name}</div>

      <p className="text-sm font-semibold text-[#0F172A]">Scan to rate your meal</p>

      {/* The code. PRINTED in a fixed physical box so every card prints the same
          size. On SCREEN it may shrink to fit its card: two fixed 176px codes side by
          side are wider than a small phone, and the preview scrolled sideways. */}
      <QrCode
        matrix={matrix}
        title={tableLabel ? `Feedback QR for table ${tableLabel}` : "Feedback QR"}
        className="aspect-square h-auto w-full max-w-44 print:h-44 print:w-44 print:max-w-none"
      />

      <div>
        {/* The general card (no tables yet) has no label line. */}
        {tableLabel && (
          <p className="text-base font-bold text-[#0F172A]">Table {tableLabel}</p>
        )}
        {/* Small print stays in the standard font, so it's easy to read whatever
            font the card's headline uses. */}
        <p className="font-system mt-0.5 text-xs text-[#64748B]">
          Takes 10 seconds · no app needed
        </p>
      </div>
    </div>
  );
}

export default async function PrintKitPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const access = await requireDashboardAccess(slug);
  if (!access.authorized) {
    return access.reason === "subscription" ? (
      <SubscriptionLocked state={access.state} />
    ) : (
      <NotAuthorized homeHref={access.homeHref} />
    );
  }

  // One query gets the restaurant + its brand logo (M26).
  const restaurant = await getRestaurantForFeedback(slug);
  if (!restaurant) notFound();

  const [tables, savedFont] = await Promise.all([
    getTablesForRestaurant(restaurant.id),
    restaurant.brandId ? getBrandFont(restaurant.brandId) : Promise.resolve(null),
  ]);
  const logoUrl = restaurant.brand?.logoDataUrl ?? null;
  // A font id that's no longer in the list just falls back to the standard font.
  const fontId = isCardFontId(savedFont) ? savedFont : null;
  const fontClass = fontId ? CARD_FONT_CLASS[fontId] : null;
  // Only the account owner may change the look — it's shared by every location.
  const canCustomise = access.isAccountOwner && !!restaurant.brandId;

  // Pre-compute every QR server-side (the encoder never touches the client).
  const tableCards = tables.map((t) => ({
    tableLabel: t.label,
    matrix: qrMatrix(feedbackUrl(slug, t.label)),
  }));

  // The GENERAL card (no ?table=) is a FALLBACK ONLY (M38): it prints just when there
  // are NO tables, so a table-less cafe/takeaway still gets a QR. Once tables exist,
  // the kit is exactly one card per table — an always-on extra card confused owners
  // ("I added 3 tables, why 4 QRs?"). It has no label line (it used to say "Order at
  // the counter", which didn't suit every venue).
  const generalCard =
    tables.length === 0
      ? { matrix: qrMatrix(feedbackUrl(slug)) }
      : null;

  return (
    <main className="font-system min-h-dvh w-full bg-white text-[#0F172A]">
      {/* Toolbar — hidden when printing. */}
      <div className="print:hidden border-b border-[#E2E8F0]">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-[#0F172A]">
              {restaurant.name} — QR kit
            </h1>
            <p className="text-sm text-[#64748B]">
              Print this, cut out the cards, and stand one on each table. No chips, no
              app.
            </p>
          </div>
          <div className="flex flex-none items-center gap-2">
            <Link
              href={`/r/${slug}/tables`}
              className="rounded-full border border-[#E2E8F0] px-3 py-1.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
            >
              ← Tables
            </Link>
            <PrintButton className="rounded-full bg-brand px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-brand-deep" />
          </div>
        </div>
      </div>

      {/* The kit itself. `qr-sheet` gets the print sizing from globals.css. */}
      <div className="qr-sheet mx-auto max-w-4xl px-5 py-8">
        {canCustomise ? (
          <CardCustomiser
            slug={slug}
            name={restaurant.name}
            logo={logoUrl}
            fontId={fontId}
            fonts={FONT_OPTIONS}
          />
        ) : (
          <p className="print:hidden mb-6 text-sm text-[#64748B]">
            The logo and font on these cards are chosen by your account owner.
          </p>
        )}

        {tables.length === 0 && (
          <div className="print:hidden mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            You haven&apos;t added any tables yet, so this kit only has one general
            card.{" "}
            <Link href={`/r/${slug}/tables`} className="font-semibold underline">
              Add your tables
            </Link>{" "}
            to get one card per table.
          </div>
        )}

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
          {tableCards.map((card) => (
            <KitCard
              key={card.tableLabel}
              matrix={card.matrix}
              name={restaurant.name}
              logoUrl={logoUrl}
              fontClass={fontClass}
              tableLabel={card.tableLabel}
            />
          ))}
          {/* Only when there are no tables — the fallback (see above). */}
          {generalCard && (
            <KitCard
              matrix={generalCard.matrix}
              name={restaurant.name}
              logoUrl={logoUrl}
              fontClass={fontClass}
              tableLabel={null}
            />
          )}
        </div>
      </div>
    </main>
  );
}
