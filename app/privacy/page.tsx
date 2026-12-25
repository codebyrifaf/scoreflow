/**
 * Privacy Policy — served at /privacy.
 *
 * The wording is edited by the operator in the console (/operator/legal/privacy) and
 * stored in the database; until it's first saved, the built-in draft is shown
 * (lib/legal-defaults.ts). Read fresh on every visit, so an edit is live at once.
 *
 * Linked from the guest feedback page too: UK data protection law expects guests to
 * be told how the details they leave (e.g. a phone number) are used.
 */
import type { Metadata } from "next";
import LegalPage from "@/app/legal/LegalPage";
import { getCompanyInfo, getLegalDocument } from "@/lib/legal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How ScoreFlow collects, uses and protects personal information.",
};

export default async function PrivacyPage() {
  const [doc, company] = await Promise.all([getLegalDocument("privacy"), getCompanyInfo()]);
  return <LegalPage doc={doc} company={company} />;
}
