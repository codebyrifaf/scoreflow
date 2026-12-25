/**
 * Edit one legal page — /operator/legal/terms or /operator/legal/privacy.
 *
 * PROTECTED by `requireOperator()`; saving re-checks it on the server (../actions.ts).
 * Any other page name is a 404.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireOperator } from "@/lib/auth-guard";
import { MAX_LEGAL_BODY, getLegalDocument, listLegalVersions } from "@/lib/legal";
import { LEGAL_DEFAULTS, LEGAL_TITLES, isLegalSlug } from "@/lib/legal-defaults";
import { formatInAppTz, formatLongDateInAppTz } from "@/lib/time";
import LegalEditor from "./LegalEditor";
import { NotAuthorized, PILL } from "../shared";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: isLegalSlug(slug) ? `Edit ${LEGAL_TITLES[slug]}` : "Legal pages",
    robots: { index: false, follow: false },
  };
}

export default async function EditLegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const access = await requireOperator();
  if (!access.authorized) return <NotAuthorized homeHref={access.homeHref} />;

  const { slug } = await params;
  if (!isLegalSlug(slug)) notFound();

  const [doc, versions] = await Promise.all([getLegalDocument(slug), listLegalVersions(slug)]);

  return (
    <main className="font-system min-h-dvh w-full bg-[#F8FAFC] text-[#0F172A]">
      <div className="mx-auto w-full max-w-6xl px-5 py-8">
        <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            {/* A plain <a>, not <Link>: a full page load, so the editor's "you have
                unsaved changes" warning gets its chance to stop it. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full page load on purpose (see above) */}
            <a
              href="/operator/legal"
              className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#0F172A]"
            >
              <span aria-hidden="true">‹</span> Legal pages
            </a>
            <h1 className="mt-2 text-2xl font-bold tracking-tight">Edit {doc.title}</h1>
            <p className="mt-1 text-sm text-[#64748B]">
              {doc.isDraft
                ? "Showing the built-in first draft — it becomes yours the first time you save."
                : `Last saved ${doc.updatedAt ? formatInAppTz(doc.updatedAt.toISOString()) : ""} by ${doc.updatedBy}.`}
            </p>
          </div>
          <a
            href={`/${slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`${PILL} flex-none`}
          >
            View live page ↗
          </a>
        </header>

        <details className="mb-5 rounded-2xl border border-[#E2E8F0] bg-white p-4 text-sm text-[#334155]">
          <summary className="cursor-pointer font-medium text-[#0F172A]">Formatting tips</summary>
          <ul className="mt-3 list-disc space-y-1.5 pl-5">
            <li>
              <code>## 1. Title</code> starts a numbered section — it also appears in the
              page&apos;s Contents list.
            </li>
            <li>
              <code>### Title</code> is a smaller heading inside a section.
            </li>
            <li>
              A line starting <code>- </code> is a bullet point; <code>1. </code> numbers it.
            </li>
            <li>
              <code>**words**</code> makes words bold; <code>[words](https://…)</code> makes
              a link.
            </li>
            <li>Leave an empty line between paragraphs.</li>
            <li>
              Company details (name, number, address, email, ICO) are added automatically
              at the end — set them on the Legal pages screen, not in this text.
            </li>
          </ul>
        </details>

        <LegalEditor
          slug={slug}
          title={doc.title}
          initialBody={doc.body.trimEnd()}
          draftBody={LEGAL_DEFAULTS[slug]}
          effectiveLabel={formatLongDateInAppTz(doc.effectiveAt.toISOString())}
          versions={versions.map((v) => ({
            id: v.id,
            savedBy: v.savedBy,
            savedAtLabel: formatInAppTz(v.createdAt.toISOString()),
            effectiveLabel: formatLongDateInAppTz(v.effectiveAt.toISOString()),
            length: v.length,
          }))}
          maxLength={MAX_LEGAL_BODY}
        />
      </div>
    </main>
  );
}
