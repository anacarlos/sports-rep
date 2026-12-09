import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/Cards";
import { filterEvents, getProduct } from "@/lib/catalog";
import { getRatings } from "@/lib/ratings";
import { reveal } from "@/lib/reveal";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Page Not Found", index: false, description: "This page doesn't exist or has moved. Search Podium, or head to the sportswear collection or events calendar." });

const Arrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
const icon = (children: React.ReactNode) => (
  <span className="trust-icon" aria-hidden="true">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
  </span>
);

export default async function NotFound() {
  const ratings = await getRatings("product");
  const picks = ["stride-long-sleeve", "contour-tight", "ridge-trail-shell", "rest-day-crew"].map((s) => getProduct(s)!);
  const next = filterEvents({})[0];

  const ways = [
    { href: "/products", label: "Shop", title: "The Collection", text: "Ten considered pieces for running, training, court and water.",
      icon: <path d="M8 4L3 8l3 3 2-1v10h8V10l2 1 3-3-5-4c-1 1.4-2.3 2-4 2s-3-.6-4-2z" /> },
    { href: "/events", label: "Take part", title: "Events", text: `Small-field days out, starting with the ${next.name}.`,
      icon: <><path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></> },
    { href: "/insights", label: "Look closer", title: "Insights", text: "Sales, ratings and reviews, with every figure downloadable.",
      icon: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /> },
  ];

  return (
    <>
      <section className="edge" style={{ paddingTop: 4 }} aria-labelledby="nf-title">
        <div className="hero hero-404">
          <div className="hero-shade" />
          <div className="hero-copy">
            <span className="glass-pill">404 · Page not found</span>
            <h1 id="nf-title">Off the course.</h1>
            <p>The page you were looking for doesn&apos;t exist or has moved. Search for it, or pick up the route below.</p>
            <form action="/search" role="search" className="nf-search">
              <label htmlFor="nf-q" className="sr-only">Search Podium</label>
              <input id="nf-q" name="q" type="search" placeholder="Search pieces and events" />
              <button type="submit" className="btn btn-ink">Search</button>
            </form>
            <div className="hero-actions">
              <Link href="/" className="btn btn-glass">Back home</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap section" aria-labelledby="ways-title" style={{ paddingBottom: 0 }}>
        <div className="head-row" {...reveal()}>
          <div><p className="eyebrow">Ways back</p><h2 id="ways-title" className="display h-section">Where to next</h2></div>
        </div>
        <ul className="nf-ways" {...reveal()}>
          {ways.map((w) => (
            <li key={w.href}>
              <Link href={w.href} className="nf-way">
                <div className="nf-way-top">
                  {icon(w.icon)}
                  <span className="round-arrow" aria-hidden="true"><Arrow /></span>
                </div>
                <div><p className="eyebrow" style={{ marginBottom: 6 }}>{w.label}</p><h3 className="h-card">{w.title}</h3></div>
                <p className="muted">{w.text}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section" aria-labelledby="picks-title">
        <div className="head-row" {...reveal()}>
          <div><p className="eyebrow">While you&apos;re here</p><h2 id="picks-title" className="display h-section">Pieces we reach for</h2></div>
          <Link href="/products" className="btn btn-ghost">View all pieces</Link>
        </div>
        <div className="grid-products" {...reveal()}>
          {picks.map((p) => <ProductCard key={p.slug} product={p} rating={ratings[p.slug]} />)}
        </div>
      </section>
    </>
  );
}
