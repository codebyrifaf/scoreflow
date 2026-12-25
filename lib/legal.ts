/**
 * The legal pages' data: the Terms & Conditions and Privacy Policy text, their
 * version history, and the company details shown on both.
 *
 * Reads are for the public pages (/terms, /privacy) and the operator console.
 * Writes are ONLY called from operator server actions (app/operator/legal/actions.ts),
 * which check `requireOperator()` first — nothing here checks who is asking.
 *
 * Until the operator first saves a page there is no database row, and the built-in
 * first draft (lib/legal-defaults.ts) is used instead.
 */

import { prisma } from "@/lib/prisma";
import {
  DRAFT_EFFECTIVE_AT,
  LEGAL_DEFAULTS,
  LEGAL_TITLES,
  type LegalSlug,
} from "@/lib/legal-defaults";

/** Longest page text accepted (characters). The drafts are ~12,000; this leaves room. */
export const MAX_LEGAL_BODY = 100_000;

export interface LegalDocumentView {
  slug: LegalSlug;
  title: string;
  /** Markdown. */
  body: string;
  /** The "Last updated" date shown on the page. */
  effectiveAt: Date;
  /** True while the page has never been saved (the built-in draft is showing). */
  isDraft: boolean;
  /** Who saved it last, and when (null for the draft). */
  updatedBy: string | null;
  updatedAt: Date | null;
}

export async function getLegalDocument(slug: LegalSlug): Promise<LegalDocumentView> {
  const row = await prisma.legalDocument.findUnique({ where: { slug } });
  if (!row) {
    return {
      slug,
      title: LEGAL_TITLES[slug],
      body: LEGAL_DEFAULTS[slug],
      effectiveAt: DRAFT_EFFECTIVE_AT,
      isDraft: true,
      updatedBy: null,
      updatedAt: null,
    };
  }
  return {
    slug,
    title: LEGAL_TITLES[slug],
    body: row.body,
    effectiveAt: row.effectiveAt,
    isDraft: false,
    updatedBy: row.updatedBy,
    updatedAt: row.updatedAt,
  };
}

/**
 * Save a page and record the version.
 *
 * `bumpDate`: move the public "Last updated" date to today. Off for small fixes
 * (a typo shouldn't tell every customer the terms changed); the very first save of
 * a page keeps the draft's date unless asked to bump it.
 */
export async function saveLegalDocument(input: {
  slug: LegalSlug;
  body: string;
  bumpDate: boolean;
  operatorEmail: string;
}): Promise<void> {
  const { slug, body, bumpDate, operatorEmail } = input;
  const existing = await prisma.legalDocument.findUnique({ where: { slug } });
  const effectiveAt = bumpDate ? new Date() : (existing?.effectiveAt ?? DRAFT_EFFECTIVE_AT);

  // One transaction: the live page and its history can never disagree.
  await prisma.$transaction([
    prisma.legalDocument.upsert({
      where: { slug },
      create: { slug, body, effectiveAt, updatedBy: operatorEmail },
      update: { body, effectiveAt, updatedBy: operatorEmail },
    }),
    prisma.legalDocumentVersion.create({
      data: { slug, body, effectiveAt, savedBy: operatorEmail },
    }),
  ]);
}

export interface LegalVersionSummary {
  id: number;
  savedBy: string;
  createdAt: Date;
  effectiveAt: Date;
  /** Characters — a quick "how big a change was this?" cue. */
  length: number;
}

/** The most recent saved versions of a page, newest first. */
export async function listLegalVersions(
  slug: LegalSlug,
  limit = 30
): Promise<LegalVersionSummary[]> {
  const rows = await prisma.legalDocumentVersion.findMany({
    where: { slug },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: { id: true, savedBy: true, createdAt: true, effectiveAt: true, body: true },
  });
  return rows.map((r) => ({
    id: r.id,
    savedBy: r.savedBy,
    createdAt: r.createdAt,
    effectiveAt: r.effectiveAt,
    length: r.body.length,
  }));
}

/** One saved version's text (for "load this version into the editor"). */
export async function getLegalVersionBody(slug: LegalSlug, id: number): Promise<string | null> {
  const row = await prisma.legalDocumentVersion.findFirst({
    where: { id, slug },
    select: { body: true },
  });
  return row?.body ?? null;
}

// ── Company details ──────────────────────────────────────────────────────────

export interface CompanyInfo {
  companyName: string;
  companyNumber: string;
  registeredAddress: string;
  contactEmail: string;
  icoNumber: string;
}

export const EMPTY_COMPANY_INFO: CompanyInfo = {
  companyName: "",
  companyNumber: "",
  registeredAddress: "",
  contactEmail: "",
  icoNumber: "",
};

/** The longest value each company field accepts. */
export const COMPANY_FIELD_LIMITS: Record<keyof CompanyInfo, number> = {
  companyName: 120,
  companyNumber: 40,
  registeredAddress: 300,
  contactEmail: 254,
  icoNumber: 40,
};

export async function getCompanyInfo(): Promise<CompanyInfo> {
  const row = await prisma.legalCompanyInfo.findUnique({ where: { id: 1 } });
  if (!row) return { ...EMPTY_COMPANY_INFO };
  return {
    companyName: row.companyName,
    companyNumber: row.companyNumber,
    registeredAddress: row.registeredAddress,
    contactEmail: row.contactEmail,
    icoNumber: row.icoNumber,
  };
}

export async function saveCompanyInfo(info: CompanyInfo, operatorEmail: string): Promise<void> {
  await prisma.legalCompanyInfo.upsert({
    where: { id: 1 },
    create: { id: 1, ...info, updatedBy: operatorEmail },
    update: { ...info, updatedBy: operatorEmail },
  });
}
