/**
 * The logo upload steps, as a React hook — shared by the logo tile beside the name
 * on the dashboard and the "Customise your cards" panel on the QR kit page, so both
 * behave identically:
 *
 *   pick(file) → check it's a PNG/JPG/WebP under 10 MB → shrink it in the browser
 *   (logo-image.ts) → save it with `saveLogo` (which re-checks everything on the
 *   server, account owner only) → show it.
 *   remove()   → clear it.
 *
 * Client components only (it uses the browser's canvas).
 */

import { useEffect, useState, useTransition } from "react";
import { saveLogo } from "./actions";
import { logoFileProblem, resizeToDataUrl } from "./logo-image";

export function useLogoUpload(slug: string, initial: string | null) {
  const [logo, setLogo] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, startSaving] = useTransition();

  // A "Logo saved" message fades away by itself after a few seconds.
  useEffect(() => {
    if (!saved) return;
    const t = setTimeout(() => setSaved(false), 4000);
    return () => clearTimeout(t);
  }, [saved]);

  function persist(dataUrl: string | null) {
    startSaving(async () => {
      const result = await saveLogo(slug, dataUrl);
      if (result && "error" in result) {
        setError(result.error);
        return;
      }
      setLogo(dataUrl);
      setSaved(true);
    });
  }

  async function pick(file: File) {
    setError(null);
    setSaved(false);
    const problem = logoFileProblem(file);
    if (problem) {
      setError(problem);
      return;
    }
    try {
      persist(await resizeToDataUrl(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read that image.");
    }
  }

  function remove() {
    setError(null);
    setSaved(false);
    persist(null);
  }

  return { logo, error, saved, saving, pick, remove };
}
