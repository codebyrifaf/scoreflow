/**
 * Owner Tables & NFC links page, served at `/r/[slug]/tables` (Milestone 8).
 *
 * A SERVER component, PROTECTED exactly like the dashboard: the owner manages the
 * list of tables here and copies each table's NFC link onto its chip.
 *   • Not logged in            → requireDashboardAccess redirects to /login.
 *   • Logged in, wrong owner    → "Not authorized" (no data loaded).
 *   • The restaurant's owner    → the tables manager renders.
 */

import Link from "next/link";
import { notFound } from "next/navigation";
import { requireDashboardAccess } from "@/lib/auth-guard";
import { getRestaurantBySlug } from "@/lib/restaurants";
import { getTablesForRestaurant } from "@/lib/tables";
import { feedbackUrl } from "@/lib/app-url";
import { qrMatrix } from "@/lib/qr";
import SubscriptionLocked from "@/app/SubscriptionLocked";
import TablesManager from "./TablesManager";

export const dynamic = "force-dynamic";

/** Same clean 403 screen the dashboard uses when access is denied. */
function NotAuthorized({ homeHref }: { homeHref: string }) {
  return (
    <main className="font-system flex min-h-dvh w-full flex-col items-center justify-center gap-4 bg-white px-5 py-12 text-center text-[#0F172A]">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl text-red-600">
        ⛔
      </div>
      <h1 className="text-2xl font-bold text-[#0F172A]">Not authorized</h1>
      <p className="text-[#64748B]">
        You&apos;re signed in, but these tables aren&apos;t ones you can manage.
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

export default async function TablesPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // Same security gate as the dashboard — runs before any data loads.
  const access = await requireDashboardAccess(slug);
  if (!access.authorized) {
    return access.reason === "subscription" ? (
      <SubscriptionLocked state={access.state} />
    ) : (
      <NotAuthorized homeHref={access.homeHref} />
    );
  }

  const restaurant = await getRestaurantBySlug(slug);
  if (!restaurant) {
    notFound();
  }

  const tables = await getTablesForRestaurant(restaurant.id);

  // A QR matrix per table (M30), generated server-side and passed down. The encoder
  // never reaches the client — TablesManager renders these with the pure <QrCode>.
  const tablesWithQr = tables.map((t) => ({
    id: t.id,
    label: t.label,
    qr: qrMatrix(feedbackUrl(slug, t.label)),
  }));

  return (
    <main className="font-system min-h-dvh w-full bg-white text-[#0F172A]">
      <div className="mx-auto w-full max-w-3xl px-5 py-8">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
              {restaurant.name} — Tables &amp; links
            </h1>
            <p className="text-sm text-[#64748B]">
              Add a table, then print its QR code or load its unique link onto an NFC chip.
            </p>
          </div>
          <div className="flex flex-none items-center gap-2">
            {/* The QR kit — the zero-hardware way to go live (M30). */}
            <Link
              href={`/r/${slug}/tables/print`}
              className="rounded-full bg-brand px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-brand-deep"
            >
              Print QR kit →
            </Link>
            <Link
              href={`/r/${slug}/dashboard`}
              className="rounded-full border border-[#E2E8F0] px-3 py-1.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
            >
              ← Dashboard
            </Link>
          </div>
        </header>

        {/* How-to hint — QR first (no hardware), NFC as the premium option. */}
        <div className="mb-6 space-y-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <p>
            <b>Two ways to go live. Your choice.</b>
          </p>
          <p>
            <Link href={`/r/${slug}/tables/print`} className="font-semibold underline">
              Print your QR kit
            </Link>{" "}
            and place a card on each table — no hardware needed. Or load each
            table&apos;s unique link onto a reusable NFC chip using a free app like NFC
            Tools.
          </p>
          <p>
            Either way, guests open the feedback form for that exact table with a quick
            scan or tap.
          </p>
        </div>

        <TablesManager slug={slug} tables={tablesWithQr} />
      </div>
    </main>
  );
}
