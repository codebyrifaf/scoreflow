/**
 * The operator's LEGAL PAGES console — /operator/legal.
 *
 * The Terms & Conditions and Privacy Policy are edited here, not in code: open a
 * page to change its wording (with a live preview and version history), and set
 * the company details shown on both.
 *
 * PROTECTED by `requireOperator()` (same as every operator page), and every save
 * re-checks it on the server (actions.ts).
 */

import type { Metadata } from "next";
import Link from "next/link";
import { requireOperator } from "@/lib/auth-guard";
import { getCompanyInfo, getLegalDocument } from "@/lib/legal";
import { LEGAL_SLUGS } from "@/lib/legal-defaults";
import { formatInAppTz, formatLongDateInAppTz } from "@/lib/time";
import CompanyInfoForm from "./CompanyInfoForm";
import { NotAuthorized, PILL } from "./shared";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Legal pages", robots: { index: false, follow: false } };

export default async function OperatorLegalPage() {
  const access = await requireOperator();
  if (!access.authorized) return <NotAuthorized homeHref={access.homeHref} />;

  const [docs, company] = await Promise.all([
    Promise.all(LEGAL_SLUGS.map((s) => getLegalDocument(s))),
    getCompanyInfo(),
  ]);

  return (
    <main className="font-system min-h-dvh w-full bg-[#F8FAFC] text-[#0F172A]">
      <div className="mx-auto w-full max-w-4xl px-5 py-8">
        <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-[#94A3B8]">
              Operator
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight">Legal pages</h1>
            <p className="mt-1 text-sm text-[#64748B]">
              Change your Terms &amp; Conditions and Privacy Policy here — no code needed.
            </p>
          </div>
          <div className="flex flex-none flex-wrap items-center gap-3">
            <Link href="/operator" className={PILL}>
              Overview
            </Link>
            <Link href="/operator/customers" className={PILL}>
              Customers
            </Link>
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2">
          {docs.map((d) => (
            <div key={d.slug} className="flex flex-col rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <h2 className="text-lg font-semibold">{d.title}</h2>
              <p className="mt-1 text-sm text-[#64748B]">
                Public page:{" "}
                <span className="font-mono text-[13px] text-[#0F172A]">/{d.slug}</span>
              </p>
              <p className="mt-3 text-sm text-[#334155]">
                &ldquo;Last updated&rdquo; on the page:{" "}
                <b>{formatLongDateInAppTz(d.effectiveAt.toISOString())}</b>
              </p>
              <p className="mt-1 text-sm text-[#64748B]">
                {d.isDraft ? (
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">
                    Showing the built-in first draft — not saved yet
                  </span>
                ) : (
                  <>
                    Last saved {d.updatedAt ? formatInAppTz(d.updatedAt.toISOString()) : ""} by{" "}
                    {d.updatedBy}
                  </>
                )}
              </p>
              <div className="mt-5 flex flex-wrap gap-3 pt-1 sm:mt-auto">
                {/* A plain <a> (a full page load) so that pressing Back inside the
                    editor is a real page change — the only kind the browser's
                    "unsaved changes" warning can catch. */}
                <a
                  href={`/operator/legal/${d.slug}`}
                  className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-deep"
                >
                  Edit
                </a>
                <a
                  href={`/${d.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
                >
                  View page ↗
                </a>
              </div>
            </div>
          ))}
        </section>

        <section className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
          <h2 className="text-lg font-semibold">Company details</h2>
          <p className="mt-1 mb-5 text-sm text-[#64748B]">
            Shown on both pages — in the line under the title and in the contact details at
            the end. Leave any you don&apos;t have yet blank; blank ones aren&apos;t shown.
          </p>
          <CompanyInfoForm initial={company} />
        </section>

        <p className="mt-8 text-xs leading-relaxed text-[#94A3B8]">
          The first drafts were written for how ScoreFlow works, but they aren&apos;t legal
          advice — have a solicitor review them before relying on them.
        </p>
      </div>
    </main>
  );
}
