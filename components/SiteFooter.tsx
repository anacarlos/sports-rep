import Link from "next/link";
import { SITE } from "@/lib/catalog";
import { LEGAL_DOCS } from "@/lib/legal";
import { sportPages } from "@/lib/sportPages";
import { Newsletter } from "./Newsletter";

const COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  { title: "Shop", links: [{ label: "Collection", href: "/products" }, ...sportPages.map((s) => ({ label: s.name, href: `/sports/${s.slug}` }))] },
  {
    title: "Events",
    links: [
      { label: "Calendar", href: "/events" },
      { label: "Running", href: "/events?sport=Running" },
      { label: "Charity football", href: "/events?sport=Football" },
    ],
  },
  {
    title: "Guides",
    links: [
      { label: "Style guides", href: "/style-guides" },
      { label: "Compare products", href: "/compare" },
      { label: "Kit Finder", href: "/kit-finder" },
      { label: "Workout plans", href: "/training" },
      { label: "The Podium book", href: "/book" },
    ],
  },
  { title: "Explore", links: [{ label: "Home", href: "/" }, { label: "Pricing", href: "/pricing" }, { label: "Locations", href: "/locations" }, { label: "Insights", href: "/insights" }, { label: "Volunteer", href: "/volunteer" }, { label: "Help", href: "/help" }, { label: "Search", href: "/search" }, { label: "Sign in", href: "/sign-in" }] },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Newsletter />
      <div className="footer-main">
        <div className="footer-inner">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="footer-word">{SITE.wordmark}</div>
              <p>{SITE.tagline} Kit that earns its place, and start lines worth getting up early for.</p>
            </div>
            {COLUMNS.map((col) => (
              <nav key={col.title} className="footer-col" aria-labelledby={`footer-${col.title}`}>
                <h2 id={`footer-${col.title}`}>{col.title}</h2>
                <ul>
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link href={l.href}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
          <div className="footer-bottom">
            <span>© 2026 {SITE.wordmark}</span>
            <nav className="footer-legal" aria-label="Legal">
              {LEGAL_DOCS.map((d) => <Link key={d.path} href={d.path}>{d.label}</Link>)}
            </nav>
            <span>Demo content: products, events and sales figures are illustrative.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
