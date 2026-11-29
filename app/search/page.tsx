import type { Metadata } from "next";
import Link from "next/link";
import { EventCard, ProductCard } from "@/components/Cards";
import { SearchIcon } from "@/components/SiteHeader";
import { filterEvents, filterProducts } from "@/lib/catalog";
import { getAllFeedback } from "@/lib/feedback";
import { NO_RATING, ratingsFrom } from "@/lib/ratings";

type SP = Promise<{ q?: string }>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const { q = "" } = await searchParams;
  return {
    title: q ? `Search: ${q}` : "Search",
    description: "Search the Sports Rep collection and events calendar.",
    // Result pages are thin, duplicate content: keep them out of the index but let crawlers follow links.
    robots: { index: false, follow: true },
  };
}

export default async function SearchPage({ searchParams }: { searchParams: SP }) {
  const q = ((await searchParams).q ?? "").trim().slice(0, 100);
  const productHits = q ? filterProducts({ q }) : [];
  const eventHits = q ? filterEvents({ q }) : [];
  const feedback = await getAllFeedback();
  const pr = ratingsFrom(feedback, "product");
  const er = ratingsFrom(feedback, "event");
  const total = productHits.length + eventHits.length;

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <h1>Search</h1>
          <form method="get" role="search" className="header-search" style={{ marginTop: 22, maxWidth: 620 }}>
            <label htmlFor="search-q" className="sr-only">Search products and events</label>
            <SearchIcon size={18} />
            <input id="search-q" name="q" type="search" defaultValue={q} placeholder="Try “running”, “tennis” or “Milan”" style={{ width: "100%", height: 52, fontSize: "1.05rem" }} />
          </form>
          {q && <p className="muted" role="status" style={{ marginTop: 14 }}>{total} result{total === 1 ? "" : "s"} for “{q}”</p>}
        </div>
      </header>

      <div className="container">
        {!q && (
          <div className="empty" style={{ marginTop: 40 }}>
            <h2>What are you looking for?</h2>
            <p className="muted">Search across products, categories, sports, colours, cities and venues.</p>
          </div>
        )}

        {q && total === 0 && (
          <div className="empty" style={{ marginTop: 40 }}>
            <h2>No results</h2>
            <p className="muted">
              Nothing matched “{q}”. Browse the <Link className="link-arrow" href="/products">collection</Link> or the{" "}
              <Link className="link-arrow" href="/events">events calendar</Link>.
            </p>
          </div>
        )}

        {productHits.length > 0 && (
          <section className="section-tight" aria-labelledby="sr-products">
            <div className="section-head"><h2 id="sr-products">Products <span className="muted">({productHits.length})</span></h2></div>
            <div className="grid grid-products">
              {productHits.map((p) => <ProductCard key={p.slug} product={p} rating={pr[p.slug] ?? NO_RATING} />)}
            </div>
          </section>
        )}

        {eventHits.length > 0 && (
          <section className="section-tight" aria-labelledby="sr-events">
            <div className="section-head"><h2 id="sr-events">Events <span className="muted">({eventHits.length})</span></h2></div>
            <div className="grid grid-events">
              {eventHits.map((e) => <EventCard key={e.slug} event={e} rating={er[e.slug] ?? NO_RATING} />)}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
