import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import Script from "next/script";
import { ClerkProvider } from "@clerk/nextjs";
import { ProfileProvider } from "@/components/ProfileProvider";
import { Inter, Inter_Tight } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { JsonLd } from "@/components/JsonLd";
import { ScrollReveal } from "@/components/ScrollReveal";
import { ShopProvider } from "@/components/ShopProvider";
import { ChatWidget } from "@/components/ChatWidget";
import { SITE } from "@/lib/catalog";
import "./globals.css";
import { clampText } from "@/lib/seo";

// Light, airy display face for headings; Inter for body copy.
const display = Inter_Tight({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-display-face", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-body-face", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: Considered Sportswear & Curated Events`, template: `%s | ${SITE.name}` },
  description: clampText(SITE.description),
  applicationName: SITE.name,
  keywords: ["sportswear", "running clothing", "trail running", "tennis clothing", "half marathon", "sports events UK", "open water swim", "sportive"],
  // No url here: every page would inherit the home page's address. Pages set their own (see lib/seo.ts).
  openGraph: { type: "website", siteName: SITE.name, locale: "en_GB" },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
  // Proves to Google Search Console that this site is ours. It's public, and has to stay here.
  verification: { google: "iLUpEITpJejPzBDP-_MzKDyAQgB6HlX3Xs4sxC1H0L0" },
};

// Clerk's sign-in boxes and account menu use the site's own colours, so they follow light and dark mode.
const CLERK_LOOK = {
  variables: {
    colorPrimary: "var(--ink)",
    colorPrimaryForeground: "var(--bg)",
    colorBackground: "var(--surface)",
    colorForeground: "var(--ink)",
    colorMutedForeground: "var(--muted)",
    colorInput: "var(--surface)",
    colorInputForeground: "var(--ink)",
    colorBorder: "var(--border)",
    colorDanger: "var(--error)",
    colorNeutral: "var(--ink)",
    fontFamily: "var(--body)",
    borderRadius: "14px",
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF8F4",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the inline script below adds the `js` class before React hydrates.
    // data-theme: every visit opens in light mode; the moon button in the header switches to dark.
    <html lang="en" className={`${display.variable} ${body.variable}`} data-theme="light" suppressHydrationWarning>
      <body>
        {/* Runs before content paints, so scroll-reveal items start hidden without a flash. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        {/* Every photo is served by Unsplash: open that connection while the page is still loading.
            React moves this <link> into <head>. */}
        <link rel="preconnect" href="https://images.unsplash.com" />
        {/* Umami: privacy-friendly visit counts, no cookies. It loads after the page is ready, so it never
            slows it down, and data-domains stops it counting visits on localhost while developing. */}
        <Script
          src="https://cloud.umami.is/script.js"
          data-website-id="c7434b63-a777-49c4-bc25-7873591e7c23"
          data-domains="sports-rep.vercel.app"
          strategy="afterInteractive"
        />
        <a className="skip-link" href="#main">Skip to content</a>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Organization",
            name: SITE.name,
            url: SITE.url,
            description: clampText(SITE.description),
            potentialAction: {
              "@type": "SearchAction",
              target: `${SITE.url}/search?q={search_term_string}`,
              "query-input": "required name=search_term_string",
            },
          }}
        />
        <ClerkProvider signInUrl="/sign-in" signUpUrl="/sign-up" appearance={CLERK_LOOK}>
          <ProfileProvider>
            <ShopProvider>
              <SiteHeader />
              <main id="main" tabIndex={-1}>{children}</main>
              <SiteFooter />
              <ChatWidget />
            </ShopProvider>
          </ProfileProvider>
        </ClerkProvider>
        <Suspense fallback={null}><ScrollReveal /></Suspense>
      </body>
    </html>
  );
}
