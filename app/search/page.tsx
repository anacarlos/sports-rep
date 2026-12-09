import type { Metadata } from "next";
import Link from "next/link";
import { EventCard, ProductCard } from "@/components/Cards";
import { SearchIcon } from "@/components/SiteHeader";
import { filterEvents, filterProducts } from "@/lib/catalog";
import { getRatings } from "@/lib/ratings";

type SP = Promise<{ q?: string }>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const { q = "" } = await searchParams;
  return {
    title: q ? `Search Results for “${q.slice(0, 40)}”` : "Search Sportswear & Events",
    description: "Search Podium's sportswear collection and UK events calendar by name, sport, city or category.",
    // Result pages are thin, duplicate content: keep them out of the index but let crawlers follow links.
    robots: { index: false, follow: true },
  };
}

export default async function SearchPage({ searchParams }: { searchParams: SP }) {
  const q = ((await searchParams).q ?? "").trim().slice(0, 100);
  const productHits = q ? filterProducts({ q }) : [];
  const eventHits = q ? filterEvents({ q }) : [];
  const ratings = await getRatings("product");
  const total = productHits.length + eventHits.length;

  return (
    <section className="wrap page-top">
      <div className="page-intro">
        <p className="eyebrow">Search</p>
        <h1 className="display h-page">Find something</h1>
        <form method="get" role="search" className="filter-bar" style={{ marginTop: 28 }}>
          <label className="search-field">
            <SearchIcon />
            <span className="sr-only">Search pieces and events</span>
            <input name="q" type="search" defaultValue={q} placeholder="Try “trail”, “swim” or “Bath”" />
          </label>
          <button type="submit" className="btn btn-ink" style={{ height: 48, padding: "0 24px", fontSize: 14 }}>Search</button>
        </form>
        {q && <p className="result-label" role="status" style={{ margin: 0 }}>{total} result{total === 1 ? "" : "s"} for “{q}”</p>}
      </div>

      {!q && (
        <div className="empty">
          <h2>What are you looking for?</h2>
          <p style={{ marginBottom: 0 }}>Search pieces, categories, colours, sports, cities and venues.</p>
        </div>
      )}
      {q && total === 0 && (
        <div className="empty">
          <h2>Nothing matches that yet</h2>
          <p>Try another word, or browse everything.</p>
          <div className="hero-actions" style={{ marginTop: 0 }}>
            <Link href="/products" className="btn btn-ink">The Collection</Link>
            <Link href="/events" className="btn btn-line">Events</Link>
          </div>
        </div>
      )}
      {productHits.length > 0 && (
        <section aria-labelledby="sr-products" style={{ marginBottom: 72 }}>
          <h2 id="sr-products" className="display h-section" style={{ marginBottom: 32 }}>Pieces <span className="muted">({productHits.length})</span></h2>
          <div className="grid-products">{productHits.map((p) => <ProductCard key={p.slug} product={p} rating={ratings[p.slug]} />)}</div>
        </section>
      )}
      {eventHits.length > 0 && (
        <section aria-labelledby="sr-events">
          <h2 id="sr-events" className="display h-section" style={{ marginBottom: 32 }}>Events <span className="muted">({eventHits.length})</span></h2>
          <div className="grid-events">{eventHits.map((e) => <EventCard key={e.slug} event={e} />)}</div>
        </section>
      )}
    </section>
  );
}
