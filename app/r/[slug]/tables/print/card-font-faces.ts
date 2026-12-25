/**
 * The font files behind CARD_FONTS (./card-fonts.ts), via next/font.
 *
 * next/font downloads each font when the app is built and serves it from OUR OWN
 * domain — so it stays inside the security policy (fonts from 'self' only), and no
 * visitor's browser ever contacts Google.
 *
 * Only used on the QR-kit page. The diner's feedback page deliberately loads NO
 * webfont (see app/layout.tsx), so restaurant wifi never pays for one.
 *
 * `preload: false` on every font: the browser then downloads only the fonts that
 * actually appear on the page, instead of all seven up front.
 */

import {
  Lora,
  Montserrat,
  Nunito,
  Oswald,
  Playfair_Display,
  Poppins,
  Roboto_Slab,
} from "next/font/google";
import type { CardFontId } from "./card-fonts";

// next/font needs each call written out at the top level of the file, with
// literal options — so no loop here.
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "600", "700"], display: "swap", preload: false });
const montserrat = Montserrat({ subsets: ["latin"], display: "swap", preload: false });
const nunito = Nunito({ subsets: ["latin"], display: "swap", preload: false });
const oswald = Oswald({ subsets: ["latin"], display: "swap", preload: false });
const playfair = Playfair_Display({ subsets: ["latin"], display: "swap", preload: false });
const lora = Lora({ subsets: ["latin"], display: "swap", preload: false });
const robotoSlab = Roboto_Slab({ subsets: ["latin"], display: "swap", preload: false });

/** The CSS class that switches an element (and everything inside it) to that font. */
export const CARD_FONT_CLASS: Record<CardFontId, string> = {
  poppins: poppins.className,
  montserrat: montserrat.className,
  nunito: nunito.className,
  oswald: oswald.className,
  playfair: playfair.className,
  lora: lora.className,
  "roboto-slab": robotoSlab.className,
};
