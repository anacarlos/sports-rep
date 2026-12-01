import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Inter, Inter_Tight } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { JsonLd } from "@/components/JsonLd";
import { ScrollReveal } from "@/components/ScrollReveal";
import { ShopProvider } from "@/components/ShopProvider";
import { SITE } from "@/lib/catalog";
import "./globals.css";

// Light, airy display face for headings; Inter for body copy.
const display = Inter_Tight({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-display-face", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-body-face", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: Considered Sportswear & Curated Events`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: ["sportswear", "running clothing", "trail running", "tennis clothing", "half marathon", "sports events UK", "open water swim", "sportive"],
  openGraph: { type: "website", siteName: SITE.name, locale: "en_GB", url: "/" },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF8F4" },
    { media: "(prefers-color-scheme: dark)", color: "#1D1F1B" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the inline scripts below add the `js` class and data-theme before React hydrates.
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <body>
        {/* Runs before content paints, so scroll-reveal items start hidden without a flash. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        {/* Light or dark: the visitor's saved choice, else their device setting. Set before paint. */}
        <script dangerouslySetInnerHTML={{ __html: "try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t}catch(e){}" }} />
        {/* Every photo is served by Unsplash: open that connection while the page is still loading.
            React moves this <link> into <head>. */}
        <link rel="preconnect" href="https://images.unsplash.com" />
        <a className="skip-link" href="#main">Skip to content</a>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Organization",
            name: SITE.name,
            url: SITE.url,
            description: SITE.description,
            potentialAction: {
              "@type": "SearchAction",
              target: `${SITE.url}/search?q={search_term_string}`,
              "query-input": "required name=search_term_string",
            },
          }}
        />
        <ShopProvider>
          <SiteHeader />
          <main id="main" tabIndex={-1}>{children}</main>
          <SiteFooter />
        </ShopProvider>
        <Suspense fallback={null}><ScrollReveal /></Suspense>
      </body>
    </html>
  );
}
