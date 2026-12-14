/**
 * Root layout — wraps every page.
 *
 * Order on screen: skip link → disclaimer banner → sticky header → page → footer.
 * The theme script runs in <head> so dark mode applies before first paint.
 */
import type { Metadata } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import "./globals.css";

import { themeInitScript } from "@/lib/theme";
import DisclaimerBanner from "@/components/layout/DisclaimerBanner";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";

// Fonts are self-hosted by next/font at build time (no runtime Google call).
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const newsreader = Newsreader({ variable: "--font-newsreader", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "Firstfold · New Store Launcher",
    template: "%s · Firstfold",
  },
  description:
    "An illustrative launch dashboard for a US burrito chain's first Singapore store. Synthetic data. Not affiliated with any brand.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: the theme script changes <html class> before
    // React loads, which is expected and harmless.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${newsreader.variable} min-h-screen antialiased`}
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded focus:bg-surface focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        {/* Banner and header stick to the top together, so the disclaimer is
            always on screen. */}
        <div className="sticky top-0 z-40">
          <DisclaimerBanner />
          <SiteHeader />
        </div>
        <main id="main" className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
