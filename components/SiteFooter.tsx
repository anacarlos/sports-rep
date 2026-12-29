import Link from "next/link";
import { CATEGORIES, SITE } from "@/lib/catalog";
import { LEGAL_DOCS } from "@/lib/legal";
import { Newsletter } from "./Newsletter";

const COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  { title: "Shop", links: CATEGORIES.map((c) => ({ label: c, href: `/products?category=${c}` })) },
  {
    title: "Events",
    links: [
      { label: "Calendar", href: "/events" },
      { label: "Running", href: "/events?sport=Running" },
      { label: "Charity football", href: "/events?sport=Football" },
    ],
  },
  { title: "Explore", links: [{ label: "The Podium book", href: "/book" }, { label: "Workout plans", href: "/training" }, { label: "Locations", href: "/locations" }, { label: "Insights", href: "/insights" }, { label: "Volunteer", href: "/volunteer" }, { label: "Help", href: "/help" }, { label: "Sign in", href: "/sign-in" }, { label: "Search", href: "/search" }, { label: "Home", href: "/" }] },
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
