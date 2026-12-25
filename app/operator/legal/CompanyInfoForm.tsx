"use client";

/**
 * The company details shown on both legal pages (operator only). Every field is
 * optional: a blank one simply isn't shown on the pages. Re-validated on the server
 * (actions.ts → saveCompanyInfoAction).
 */

import { useActionState, useEffect, useState } from "react";
import { saveCompanyInfoAction, type CompanyInfoState } from "./actions";
import type { CompanyInfo } from "@/lib/legal";

const FIELD =
  "w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-[15px] text-[#0F172A] outline-none transition placeholder:text-[#94A3B8] focus:border-aqua-600 focus:ring-4 focus:ring-aqua-500/25";

const FIELDS: { key: keyof CompanyInfo; label: string; placeholder: string; hint?: string; multiline?: boolean; type?: string }[] = [
  { key: "companyName", label: "Company name", placeholder: "e.g. ScoreFlow Ltd", hint: "Shown under each page's title and in the contact details." },
  { key: "companyNumber", label: "Company number", placeholder: "e.g. 12345678", hint: "Your Companies House number." },
  { key: "registeredAddress", label: "Registered address", placeholder: "Street, town, postcode", multiline: true },
  { key: "contactEmail", label: "Contact email", placeholder: "e.g. hello@yourdomain.co.uk", type: "email", hint: "Where people send questions and privacy requests." },
  { key: "icoNumber", label: "ICO registration number", placeholder: "e.g. ZA123456", hint: "From your ICO data protection fee registration." },
];

export default function CompanyInfoForm({ initial }: { initial: CompanyInfo }) {
  const [state, action, pending] = useActionState<CompanyInfoState, FormData>(
    saveCompanyInfoAction,
    undefined
  );
  const errors = state && "errors" in state ? state.errors : {};
  // What the boxes show: the last submitted values (kept through React's reset of
  // the form after a submit), otherwise what's saved.
  const values = state?.values ?? initial;

  // A short "Saved." that fades (raised when a save answers, cleared by a timer).
  const [saved, setSaved] = useState(false);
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

  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      {FIELDS.map((f) => (
        <div key={f.key} className="flex flex-col gap-1.5">
          <label htmlFor={`ci-${f.key}`} className="text-sm font-medium text-[#0F172A]">
            {f.label} <span className="font-normal text-[#94A3B8]">optional</span>
          </label>
          {f.multiline ? (
            <textarea
              id={`ci-${f.key}`}
              name={f.key}
              rows={3}
              defaultValue={values[f.key]}
              placeholder={f.placeholder}
              className={`${FIELD} resize-y`}
            />
          ) : (
            <input
              id={`ci-${f.key}`}
              name={f.key}
              type={f.type ?? "text"}
              defaultValue={values[f.key]}
              placeholder={f.placeholder}
              className={FIELD}
            />
          )}
          {f.hint && <p className="text-xs text-[#64748B]">{f.hint}</p>}
          {errors[f.key] && (
            <p role="alert" className="text-sm font-medium text-red-600">
              {errors[f.key]}
            </p>
          )}
        </div>
      ))}
      {errors.form && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {errors.form}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-brand px-5 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-brand-deep disabled:cursor-not-allowed disabled:bg-[#E2E8F0] disabled:text-[#94A3B8]"
        >
          {pending ? "Saving…" : "Save details"}
        </button>
        {saved && (
          <span role="status" className="text-sm font-medium text-green-600">
            Saved — both pages updated.
          </span>
        )}
      </div>
    </form>
  );
}
