import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { appUrl } from "@/lib/app-url";
import { introDecisionScript } from "@/lib/opening-intro";
import { SITE_PROMISE } from "./landing/tokens";
import OpeningIntro from "./OpeningIntro";
import "./globals.css";

/**
 * Only the MONO face is a real webfont — it's used by `font-mono` for slugs and NFC
 * links, where a fixed-width face genuinely helps you read a URL character by
 * character.
 *
 * Geist SANS used to be downloaded here too and was never rendered once: `body` fell
 * back to Arial and every screen set `.font-system` (the native stack) over the top.
 * The app's whole look is built on the platform's own UI font, so the sans webfont
 * was pure weight on every page load — including the diner's, on restaurant wifi.
 */
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/**
 * The public origin. Used to make OG/canonical URLs absolute.
 *
 * ⚠️ From `appUrl()`, the ONE place the app decides its own address. This file kept a
 * private copy that fell back to a hard-coded `scoreflow-six.vercel.app` — which
 * stopped existing when the Vercel project was recreated, while lib/app-url.ts's
 * header went on claiming every copy had been folded into it. One rule, one place.
 */
const SITE_URL = appUrl();

/**
 * Site metadata (rewritten in M23).
 *
 * ⚠️ The old description read: "…sends happy guests to Google and routes complaints
 * quietly to you." That is the description Google puts in its search results and
 * that WhatsApp/LinkedIn show when someone shares the link — so the product's most
 * public sentence was advertising **review gating**, the exact thing we removed.
 *
 * There was also no Open Graph data at all, which meant sharing the link — the way
 * one restaurant owner tells another about it — produced a bare grey rectangle.
 * For a product whose whole pitch is "premium", that was the first impression.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ScoreFlow — hear it at the table, not on Google",
    template: "%s · ScoreFlow",
  },
  // The sentence Google prints in its results. It is the SAME string as the
  // promise under the hero headline (SITE_PROMISE in app/landing/tokens.ts) — it
  // used to be a separate copy that had to be remembered and kept in step by hand,
  // and three times it fell behind the page. Now there's one copy.
  description: SITE_PROMISE,
  applicationName: "ScoreFlow",
  keywords: [
    "restaurant feedback",
    "guest feedback",
    "QR table feedback",
    "NFC table feedback",
    "Google reviews for restaurants",
    "Tripadvisor reviews for restaurants",
    "restaurant review management",
  ],
  openGraph: {
    type: "website",
    siteName: "ScoreFlow",
    locale: "en_GB",
    url: SITE_URL,
    title: "Hear it at the table. Not on Google.",
    // What WhatsApp / LinkedIn / Facebook show under a shared link — the same promise.
    description: SITE_PROMISE,
  },
  twitter: {
    card: "summary_large_image",
    title: "Hear it at the table. Not on Google.",
    description: SITE_PROMISE,
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      // en-GB, not en-US: the product is sold in the UK.
      lang="en-GB"
      className={`${geistMono.variable} h-full antialiased`}
      // The intro script below sets `data-intro` on <html> before React loads.
      // That's intended, so don't report it as a server/browser mismatch.
      suppressHydrationWarning
      // globals.css scrolls smoothly (for "See how it works" etc.). This tells
      // Next.js to switch that off while CHANGING pages, so a new page starts at
      // the top at once instead of gliding there (Next 16 asks for it explicitly).
      data-scroll-behavior="smooth"
    >
      <head>
        {/* Decides — before the page is drawn — whether this load gets the opening
            intro (lib/opening-intro.ts). Must be this early: any later and returning
            visitors and guests would see a flash of the navy screen. */}
        <script dangerouslySetInnerHTML={{ __html: introDecisionScript() }} />
      </head>
      <body className="min-h-full flex flex-col">
        <OpeningIntro />
        {children}
        {/*
          Page-view analytics (M23). Without it you are selling blind: you cannot
          answer "how many people saw the landing page, and how many started a
          trial?" — which is the only number that tells you whether the page works.
          Cookie-free and no personal data, so it needs no consent banner.
        */}
        <Analytics />
      </body>
    </html>
  );
}
