import type { Metadata } from "next";
import Link from "next/link";
import { EventCard, ProductCard } from "@/components/Cards";
import { CommentItem } from "@/components/FeedbackSection";
import { Photo } from "@/components/Photo";
import { ScrollReveal } from "@/components/ScrollReveal";
import { events, filterEvents, formatPrice, getEvent, getProduct, products } from "@/lib/catalog";
import { getAllFeedback } from "@/lib/feedback";
import { NO_RATING, ratingsFrom } from "@/lib/ratings";
import { reveal } from "@/lib/reveal";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const feedback = await getAllFeedback();
  const productRatings = ratingsFrom(feedback, "product");
  const eventRatings = ratingsFrom(feedback, "event");
  const featured = ["aurelia-runner", "regalia-track-jacket", "monarch-duffel", "chrono-sport-watch"].map((s) => getProduct(s)!);
  const upcoming = filterEvents({}).slice(0, 3);
  const hero = getProduct("regalia-track-jacket")!;

  return (
    <>
      <ScrollReveal />
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow" {...reveal(0)}>Autumn / Winter 2026</span>
            <h1 id="hero-title" {...reveal(1)}>Performance, <em>refined</em> to the last stitch.</h1>
            <p className="lede" {...reveal(2)}>
              Discover premium sportswear crafted for athletes who value detail, and reserve your place at our signature
              events, from Riviera half marathons to Alpine trail classics.
            </p>
            <div className="hero-actions" {...reveal(3)}>
              <Link href="/products" className="btn btn-primary">Explore the collection</Link>
              <Link href="/events" className="btn btn-ghost">View events</Link>
            </div>
            <dl className="hero-stats" {...reveal(4)}>
              <div><dt>Pieces</dt><dd>{products.length}</dd></div>
              <div><dt>Events</dt><dd>{events.length}</dd></div>
              <div><dt>Reviews</dt><dd>{feedback.length}</dd></div>
            </dl>
          </div>
          <div className="hero-visual" {...reveal(2)}>
            <Photo src={hero.image} alt={hero.imageAlt} sizes="(max-width: 860px) 90vw, 480px" priority />
            <div className="badge-float">
              <div>
                <span className="muted" style={{ fontSize: "0.8rem" }}>Signature piece</span>
                <br />
                <strong>{hero.name}</strong>
              </div>
              <Link href={`/products/${hero.slug}`} className="btn btn-primary btn-sm">{formatPrice(hero.price)}</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="featured-title">
        <div className="container">
          <div className="section-head" {...reveal()}>
            <div>
              <span className="eyebrow">The collection</span>
              <h2 id="featured-title">Featured pieces</h2>
              <p>Technical fabrics, tailored silhouettes and finishes that last season after season.</p>
            </div>
            <Link href="/products" className="link-arrow">Shop all <span aria-hidden="true">→</span></Link>
          </div>
          <div className="grid grid-products">
            {featured.map((p, i) => (
              <div key={p.slug} {...reveal(i)}>
                <ProductCard product={p} rating={productRatings[p.slug] ?? NO_RATING} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: "var(--bg-alt)" }} aria-labelledby="events-title">
        <div className="container">
          <div className="section-head" {...reveal()}>
            <div>
              <span className="eyebrow">Calendar</span>
              <h2 id="events-title">Upcoming events</h2>
              <p>Curated races and tournaments in remarkable places, with the details taken care of.</p>
            </div>
            <Link href="/events" className="link-arrow">All events <span aria-hidden="true">→</span></Link>
          </div>
          <div className="grid grid-events">
            {upcoming.map((e, i) => (
              <div key={e.slug} {...reveal(i)}>
                <EventCard event={e} rating={eventRatings[e.slug] ?? NO_RATING} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="voices-title">
        <div className="container">
          <div className="section-head" {...reveal()}>
            <div>
              <span className="eyebrow">In their words</span>
              <h2 id="voices-title">Latest feedback</h2>
            </div>
            <Link href="/insights" className="link-arrow">See insights <span aria-hidden="true">→</span></Link>
          </div>
          <ul className="grid grid-3" style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {feedback.slice(0, 3).map((f, i) => {
              const target = f.targetType === "product" ? getProduct(f.targetSlug) : getEvent(f.targetSlug);
              return (
                <CommentItem key={f.id} name={f.name} rating={f.rating} body={f.body} createdAt={f.createdAt} liProps={reveal(i)}>
                  {target && (
                    <Link className="ref link-arrow" href={`/${f.targetType}s/${f.targetSlug}`}>
                      On {target.name} <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </CommentItem>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="section-tight" aria-labelledby="cta-title">
        <div className="container">
          <div className="cta-band" {...reveal()}>
            <div>
              <h2 id="cta-title">Your data, ready to go.</h2>
              <p>Explore sales and feedback trends, then export products, events and reviews to CSV.</p>
            </div>
            <Link href="/insights" className="btn btn-light">Open insights</Link>
          </div>
        </div>
      </section>
    </>
  );
}
