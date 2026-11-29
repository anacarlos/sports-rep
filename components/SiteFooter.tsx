import Link from "next/link";
import { CATEGORIES, SITE } from "@/lib/catalog";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Link href="/" className="brand">Podium<span aria-hidden="true">.</span></Link>
          <p>{SITE.tagline} Crafted performance wear and signature sporting events, reviewed by our community.</p>
        </div>
        <nav aria-labelledby="footer-shop">
          <h2 id="footer-shop">Collection</h2>
          <ul>
            {CATEGORIES.map((c) => (
              <li key={c}><Link href={`/products?category=${encodeURIComponent(c)}`}>{c}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-labelledby="footer-events">
          <h2 id="footer-events">Events</h2>
          <ul>
            <li><Link href="/events">Calendar</Link></li>
            <li><Link href="/events?sport=Running">Running</Link></li>
            <li><Link href="/events?sport=Tennis">Tennis</Link></li>
          </ul>
        </nav>
        <nav aria-labelledby="footer-data">
          <h2 id="footer-data">Data</h2>
          <ul>
            <li><Link href="/insights">Insights</Link></li>
            <li><a href="/api/export/products" download>Products CSV</a></li>
            <li><a href="/api/export/events" download>Events CSV</a></li>
            <li><a href="/api/export/feedback" download>Feedback CSV</a></li>
          </ul>
        </nav>
      </div>
      <div className="footer-bottom">
        <div className="container">© 2026 {SITE.name}. Demo content: products, events and sales figures are illustrative.</div>
      </div>
    </footer>
  );
}
