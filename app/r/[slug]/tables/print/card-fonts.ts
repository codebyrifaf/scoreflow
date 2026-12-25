/**
 * The fonts an account can choose for its printed QR cards — a FIXED list, so the
 * saved value is always one of these ids (checked on save; see saveCardFont).
 *
 * Plain data, no font loading, so the server action can import it to check a value.
 * The actual font files are wired up in ./card-font-faces.ts.
 *
 * `null` (not in this list) = the standard ScoreFlow font, the default.
 */

export const CARD_FONTS = [
  { id: "poppins", label: "Poppins", note: "Modern & friendly" },
  { id: "montserrat", label: "Montserrat", note: "Bold & urban" },
  { id: "nunito", label: "Nunito", note: "Soft & rounded" },
  { id: "oswald", label: "Oswald", note: "Tall & punchy" },
  { id: "playfair", label: "Playfair Display", note: "Elegant serif" },
  { id: "lora", label: "Lora", note: "Warm & classic" },
  { id: "roboto-slab", label: "Roboto Slab", note: "Sturdy slab" },
] as const;

export type CardFontId = (typeof CARD_FONTS)[number]["id"];

export function isCardFontId(value: unknown): value is CardFontId {
  return CARD_FONTS.some((f) => f.id === value);
}
