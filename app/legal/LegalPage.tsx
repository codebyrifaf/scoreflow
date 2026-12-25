/**
 * The layout shared by /terms and /privacy (server component).
 *
 *   logo + "Back to home"
 *   "Legal" · title · "<company> — Last updated <date>"
 *   Contents (links to each numbered section)
 *   the document (Markdown, edited by the operator in /operator/legal)
 *   Contact details (the company fields — each line only if it's filled in)
 *   footer: Terms · Privacy · ©
 */

import Link from "next/link";
import BrandLogo from "@/app/BrandLogo";
import LegalMarkdown from "./LegalMarkdown";
import { tableOfContents } from "@/lib/legal-format";
import { formatLongDateInAppTz } from "@/lib/time";
import type { CompanyInfo, LegalDocumentView } from "@/lib/legal";

export default function LegalPage({
  doc,
  company,
}: {
  doc: LegalDocumentView;
  company: CompanyInfo;
}) {
  const toc = tableOfContents(doc.body);
  const updated = formatLongDateInAppTz(doc.effectiveAt.toISOString());
  const hasContact =
    company.companyName ||
    company.companyNumber ||
    company.registeredAddress ||
    company.contactEmail ||
    company.icoNumber;

  return (
    <div className="font-system min-h-dvh w-full bg-white text-[#0F172A]">
      <header className="border-b border-[#E2E8F0]">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center justify-between gap-4 px-5">
          <Link href="/" className="flex-none" aria-label="ScoreFlow home">
            <BrandLogo markOnlyOnTinyScreens />
          </Link>
          <Link
            href="/"
            className="whitespace-nowrap text-[14px] font-medium text-[#64748B] transition-colors hover:text-[#0F172A]"
          >
            <span aria-hidden="true">←</span> Back to home
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-5 py-12 sm:py-16">
        <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-aqua-700">
          Legal
        </p>
        <h1 className="mt-2 text-[34px] font-semibold leading-[1.1] tracking-[-0.02em] text-[#0F172A] sm:text-[44px]">
          {doc.title}
        </h1>
        <p className="mt-3 text-[15px] text-[#64748B]">
          {company.companyName ? `${company.companyName} — ` : ""}Last updated {updated}
        </p>

        {toc.length > 1 && (
          <nav
            aria-label="Contents"
            className="mt-10 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6"
          >
            <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#64748B]">
              Contents
            </p>
            <ul className="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2">
              {toc.map((t) => (
                <li key={t.id} className="min-w-0">
                  <a
                    href={`#${t.id}`}
                    className="text-[15px] text-[#334155] underline-offset-2 hover:text-aqua-700 hover:underline"
                  >
                    {t.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <article className="mt-12 break-words">
          <LegalMarkdown markdown={doc.body} />
        </article>

        <section
          aria-labelledby="legal-contact"
          className="mt-14 rounded-2xl border border-[#E2E8F0] p-5 sm:p-6"
        >
          <h2 id="legal-contact" className="text-[17px] font-semibold text-[#0F172A]">
            Contact details
          </h2>
          {hasContact ? (
            <div className="mt-3 space-y-1.5 text-[15px] text-[#334155]">
              {company.companyName && <p className="font-medium">{company.companyName}</p>}
              {company.companyNumber && <p>Company No. {company.companyNumber}</p>}
              {company.registeredAddress && (
                <p className="whitespace-pre-line">{company.registeredAddress}</p>
              )}
              {company.contactEmail && (
                <p>
                  Email:{" "}
                  <a
                    href={`mailto:${company.contactEmail}`}
                    className="font-medium text-aqua-700 underline underline-offset-2"
                  >
                    {company.contactEmail}
                  </a>
                </p>
              )}
              {company.icoNumber && <p>ICO registration number: {company.icoNumber}</p>}
            </div>
          ) : (
            <p className="mt-2 text-[15px] text-[#64748B]">
              Our contact details will appear here shortly.
            </p>
          )}
        </section>
      </main>

      <footer className="border-t border-[#E2E8F0]">
        <div className="mx-auto flex w-full max-w-3xl flex-col items-center justify-between gap-3 px-5 py-8 text-[13px] text-[#94A3B8] sm:flex-row">
          <div className="flex items-center gap-5">
            <Link href="/terms" className="font-medium text-[#64748B] hover:text-[#0F172A]">
              Terms &amp; Conditions
            </Link>
            <Link href="/privacy" className="font-medium text-[#64748B] hover:text-[#0F172A]">
              Privacy Policy
            </Link>
          </div>
          <span>
            © {new Date().getFullYear()} {company.companyName || "ScoreFlow"}
          </span>
        </div>
      </footer>
    </div>
  );
}
