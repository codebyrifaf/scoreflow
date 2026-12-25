/**
 * Terms & Conditions — served at /terms.
 *
 * The wording is edited by the operator in the console (/operator/legal/terms) and
 * stored in the database; until it's first saved, the built-in draft is shown
 * (lib/legal-defaults.ts). Read fresh on every visit, so an edit is live at once.
 */
import type { Metadata } from "next";
import LegalPage from "@/app/legal/LegalPage";
import { getCompanyInfo, getLegalDocument } from "@/lib/legal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms for using ScoreFlow, the guest feedback service for restaurants.",
};

export default async function TermsPage() {
  const [doc, company] = await Promise.all([getLegalDocument("terms"), getCompanyInfo()]);
  return <LegalPage doc={doc} company={company} />;
}
