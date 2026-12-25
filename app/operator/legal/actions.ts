"use server";

/**
 * Operator actions for the legal pages (/operator/legal).
 *
 * SECURITY: every action re-checks the operator on the server — the pages hide the
 * editor from everyone else, but a server action can be called directly, so the
 * check lives here too. Nothing from the form is trusted: the page name is checked
 * against the allowlist and every field is length-checked.
 *
 * The check used is `operatorAccessWithoutRedirect()`, not `requireOperator()`: if
 * the sign-in expired while someone was editing, a redirect to the login page would
 * throw away everything typed. Instead they get a message and the text stays put.
 */

import { revalidatePath } from "next/cache";
import { operatorAccessWithoutRedirect } from "@/lib/auth-guard";
import { isLegalSlug } from "@/lib/legal-defaults";
import {
  COMPANY_FIELD_LIMITS,
  MAX_LEGAL_BODY,
  getLegalVersionBody,
  saveCompanyInfo,
  saveLegalDocument,
  type CompanyInfo,
} from "@/lib/legal";

const SIGNED_OUT =
  "You've been signed out. Sign in again in a new tab, then come back here and try again — nothing on this screen has been lost.";
const NOT_OPERATOR = "Only the operator can change the legal pages.";

/** The operator's email, or the message to show instead. */
async function checkOperator(): Promise<{ email: string } | { error: string }> {
  const access = await operatorAccessWithoutRedirect();
  if (!access) return { error: SIGNED_OUT };
  if (!access.authorized) return { error: NOT_OPERATOR };
  return { email: access.operatorEmail };
}

export type LegalSaveState =
  | { ok: true; savedAt: string; bumped: boolean }
  | { error: string }
  | undefined;

export async function saveLegalAction(
  slug: string,
  _prev: LegalSaveState,
  formData: FormData
): Promise<LegalSaveState> {
  const who = await checkOperator();
  if ("error" in who) return who;
  if (!isLegalSlug(slug)) return { error: "Unknown page." };

  const raw = formData.get("body");
  const body = typeof raw === "string" ? raw.replace(/\r\n?/g, "\n").trim() : "";
  if (!body) return { error: "The page can't be empty." };
  if (body.length > MAX_LEGAL_BODY) {
    return {
      error: `That's too long — the limit is ${MAX_LEGAL_BODY.toLocaleString("en-GB")} characters.`,
    };
  }
  const bumped = formData.get("bumpDate") === "on";

  await saveLegalDocument({ slug, body: `${body}\n`, bumpDate: bumped, operatorEmail: who.email });
  revalidatePath(`/${slug}`);
  revalidatePath("/operator/legal");
  revalidatePath(`/operator/legal/${slug}`);
  return { ok: true, savedAt: new Date().toISOString(), bumped };
}

/** One earlier version's text, to load into the editor (it isn't live until saved). */
export async function loadLegalVersionAction(
  slug: string,
  id: number
): Promise<{ body: string } | { error: string }> {
  const who = await checkOperator();
  if ("error" in who) return who;
  if (!isLegalSlug(slug) || !Number.isInteger(id) || id <= 0) return { error: "Unknown version." };
  const body = await getLegalVersionBody(slug, id);
  return body === null ? { error: "That version no longer exists." } : { body };
}

/**
 * `values` goes back to the form: React clears a form after every submit, putting
 * each box back to its starting value — without this, a typo in the email would
 * wipe everything just typed. On success it's the tidied, saved version.
 */
export type CompanyInfoState =
  | { ok: true; values: CompanyInfo }
  | { errors: Partial<Record<keyof CompanyInfo | "form", string>>; values?: CompanyInfo }
  | undefined;

const FIELD_LABELS: Record<keyof CompanyInfo, string> = {
  companyName: "Company name",
  companyNumber: "Company number",
  registeredAddress: "Registered address",
  contactEmail: "Contact email",
  icoNumber: "ICO registration number",
};

export async function saveCompanyInfoAction(
  _prev: CompanyInfoState,
  formData: FormData
): Promise<CompanyInfoState> {
  const info = {} as CompanyInfo;
  const errors: Partial<Record<keyof CompanyInfo, string>> = {};
  for (const key of Object.keys(COMPANY_FIELD_LIMITS) as (keyof CompanyInfo)[]) {
    const raw = formData.get(key);
    // Addresses keep their line breaks; everything else is one line.
    const value =
      typeof raw === "string"
        ? key === "registeredAddress"
          ? raw.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim()
          : raw.replace(/\s+/g, " ").trim()
        : "";
    if (value.length > COMPANY_FIELD_LIMITS[key]) {
      errors[key] = `${FIELD_LABELS[key]} is too long (max ${COMPANY_FIELD_LIMITS[key]} characters).`;
    }
    info[key] = value;
  }

  // Checked BEFORE anything is saved. The tidied values only go back to the
  // person's own form, so what they typed survives the message.
  const who = await checkOperator();
  if ("error" in who) return { errors: { form: who.error }, values: info };

  if (info.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.contactEmail)) {
    errors.contactEmail = "That doesn't look like an email address.";
  }
  if (Object.keys(errors).length) return { errors, values: info };

  await saveCompanyInfo(info, who.email);
  revalidatePath("/terms");
  revalidatePath("/privacy");
  revalidatePath("/operator/legal");
  return { ok: true, values: info };
}
