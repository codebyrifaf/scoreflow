/**
 * Preparing a logo in the BROWSER before it's saved (Milestone 26) — shared by the
 * Settings logo uploader and the logo tile beside the name on the dashboard, so
 * both accept exactly the same files and produce exactly the same small image.
 *
 * The chosen image is shrunk to a small icon (~256px, WebP) on a <canvas> and handed
 * over as a compact data: URL. Doing the resize here means we never upload a
 * multi-megabyte photo, and there's no external file store to run — the tiny data
 * URL lives on the Brand row.
 *
 * ⚠️ None of this is trusted: `saveLogo` (actions.ts) re-checks the size and type
 * on the server, and only lets the account owner save. This is just the friendly path.
 */

/** Longest edge of the stored logo, in pixels. Small = tiny data URL. */
const MAX_EDGE = 256;
/** Reject absurd source files before we even try to decode them (10 MB). */
const MAX_SOURCE_BYTES = 10 * 1024 * 1024;
/** Must mirror the server's list (see actions.ts). */
export const ACCEPTED_LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];

/** Why this file can't be used as a logo, or null if it's fine to try. */
export function logoFileProblem(file: File): string | null {
  if (!ACCEPTED_LOGO_TYPES.includes(file.type)) return "Please choose a PNG, JPG or WebP image.";
  if (file.size > MAX_SOURCE_BYTES) return "That image is too large — please pick one under 10 MB.";
  return null;
}

/**
 * Draw the chosen file onto a canvas at no more than MAX_EDGE on its longest side
 * (keeping the aspect ratio), then export a compact data URL. WebP is smallest and
 * keeps transparency; if the browser can't produce WebP we fall back to PNG.
 */
export function resizeToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = Math.min(1, MAX_EDGE / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Your browser could not process that image."));
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);

      let url = canvas.toDataURL("image/webp", 0.85);
      if (!url.startsWith("data:image/webp")) {
        url = canvas.toDataURL("image/png"); // older browsers
      }
      resolve(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("That file isn't an image we can read."));
    };
    img.src = objectUrl;
  });
}
