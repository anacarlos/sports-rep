import type { Metadata } from "next";
import Link from "next/link";
import { EventCard, ProductCard } from "@/components/Cards";
import { CommentItem } from "@/components/FeedbackSection";
import { AreaSpark, Donut, MiniBars } from "@/components/MiniCharts";
import { Photo } from "@/components/Photo";
import { ScrollReveal } from "@/components/ScrollReveal";
import { events, filterEvents, getEvent, getProduct, MONTHS, products } from "@/lib/catalog";
import { getAllFeedback, summarise } from "@/lib/feedback";
import { NO_RATING, ratingsFrom } from "@/lib/ratings";
import { reveal } from "@/lib/reveal";

export const metadata: Metadata = { alternates: { canonical: "/" } };

function ArrowIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

const icon = (d: string) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export default async function Home() {
  const feedback = await getAllFeedback();
  const overall = summarise(feedback);
  const productRatings = ratingsFrom(feedback, "product");
  const eventRatings = ratingsFrom(feedback, "event");
  const featured = ["aurelia-runner", "regalia-track-jacket", "monarch-duffel", "chrono-sport-watch"].map((s) => getProduct(s)!);
  const upcoming = filterEvents({}).slice(0, 3);
  const cities = new Set(events.map((e) => e.city)).size;

  // Outcomes section figures, all derived from the catalogue and live feedback.
  const monthly = MONTHS.map((_, i) => products.reduce((sum, p) => sum + p.monthlyUnits[i], 0));
  const totalUnits = monthly.reduce((a, b) => a + b, 0);
  const growth = Math.round(((monthly[monthly.length - 1] - monthly[0]) / monthly[0]) * 100);
  const fiveStarShare = feedback.length ? feedback.filter((f) => f.rating === 5).length / feedback.length : 0;
  const fills = filterEvents({}).map((e) => Math.round((e.registered / e.capacity) * 100));
  const avgFill = Math.round(fills.reduce((a, b) => a + b, 0) / fills.length);

  return (
    <>
      <ScrollReveal />

      {/* Hero ---------------------------------------------------------------- */}
      <section className="home-hero" aria-labelledby="hero-title">
        <div className="hero-card">
          <div>
            <h1 id="hero-title" {...reveal(0)}>Move well.<br /> Feel better.</h1>
            <p {...reveal(1)}>Considered sportswear and calm, well-run events, so whatever moving looks like for you, it feels good.</p>
            <div className="hero-actions" {...reveal(2)}>
              <Link href="/products" className="btn btn-glass">Shop the collection</Link>
              <Link href="/events" className="btn btn-glass">Find an event</Link>
            </div>
          </div>
        </div>
      </section>

      <div className="trust-bar">
        <div className="container">
          <ul aria-label="At a glance">
            <li>
              {icon("M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z")}
              <span>Rated <strong>{overall.average.toFixed(1)}</strong> by our community</span>
            </li>
            <li>{icon("M4 5h16v11H8l-4 4z")}<span><strong>{overall.count}</strong> honest reviews</span></li>
            <li>{icon("M8 4l-4 3 2 4 2-1v10h8V10l2 1 2-4-4-3c-1 1.5-2.5 2-4 2s-3-.5-4-2z")}<span><strong>{products.length}</strong> considered pieces</span></li>
            <li>{icon("M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z")}<span><strong>{events.length}</strong> events in {cities} cities</span></li>
          </ul>
        </div>
      </div>

      {/* Showcase -------------------------------------------------------------- */}
      <section className="section" aria-labelledby="showcase-title">
        <div className="container">
          <div className="section-head centered" {...reveal()}>
            <span className="eyebrow">Podium</span>
            <h2 id="showcase-title">Gear and events, together</h2>
          </div>
        </div>
        <div style={{ paddingInline: "clamp(10px, 1.6vw, 20px)" }}>
          <div className="showcase">
            <div className="showcase-grid">
              <article className="glass-card" {...reveal(0)}>
                <header>
                  <div>
                    <h3><Link href="/products">The Collection</Link></h3>
                    <p>Technical pieces that feel as good as they look</p>
                  </div>
                  <span className="icon-btn"><ArrowIcon /></span>
                </header>
                <div className="glass-preview" aria-hidden="true">
                  {["aurelia-runner", "silk-touch-training-tee"].map((s) => {
                    const p = getProduct(s)!;
                    return <div key={s} className="thumb"><Photo src={p.image} alt="" sizes="170px" /></div>;
                  })}
                </div>
              </article>
              <article className="glass-card" {...reveal(1)}>
                <header>
                  <div>
                    <h3><Link href="/events">Events</Link></h3>
                    <p>Races and tournaments in beautiful places</p>
                  </div>
                  <span className="icon-btn"><ArrowIcon /></span>
                </header>
                <div className="glass-preview" aria-hidden="true">
                  <div className="thumb wide"><Photo src={upcoming[0].image} alt="" sizes="320px" /></div>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* Featured pieces -------------------------------------------------------- */}
      <section className="section" style={{ paddingTop: 0 }} aria-labelledby="featured-title">
        <div className="container">
          <div className="section-head" {...reveal()}>
            <div>
              <span className="eyebrow">The collection</span>
              <h2 id="featured-title">Featured pieces</h2>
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

      {/* Upcoming events ------------------------------------------------------- */}
      <section className="section" style={{ paddingTop: 0 }} aria-labelledby="events-title">
        <div className="container">
          <div className="section-head" {...reveal()}>
            <div>
              <span className="eyebrow">Calendar</span>
              <h2 id="events-title">Upcoming events</h2>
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

      {/* Outcomes (dark) ------------------------------------------------------- */}
      <section className="section stats-dark" aria-labelledby="stats-title">
        <div className="container">
          <div className="section-head centered" {...reveal()}>
            <span className="eyebrow">By the numbers</span>
            <h2 id="stats-title">What keeps us moving</h2>
          </div>
          <div className="stats-grid">
            <article className="stat-card wide" {...reveal(0)}>
              <span className="label">Pieces sold</span>
              <span className="value">{totalUnits.toLocaleString("en-GB")}</span>
              <p>Across the last twelve months, with November up {growth}% on last December.</p>
              <AreaSpark values={monthly} label={`Monthly units sold, from ${monthly[0]} to ${monthly[monthly.length - 1]}.`} />
            </article>
            <article className="stat-card" {...reveal(1)}>
              <span className="label">Community</span>
              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <Donut share={fiveStarShare} size={96} label={`${Math.round(fiveStarShare * 100)}% of reviews are five stars.`} />
                <span className="value">{Math.round(fiveStarShare * 100)}%</span>
              </div>
              <p>of reviews give a full five stars.</p>
            </article>
            <article className="stat-card" {...reveal(0)}>
              <span className="label">Events</span>
              <span className="value">{avgFill}%</span>
              <p>average share of places already taken.</p>
              <MiniBars values={fills} label={`Places taken per event: ${fills.join("%, ")}%.`} />
            </article>
            <article className="stat-card wide" {...reveal(1)}>
              <span className="label">Average rating</span>
              <span className="value">{overall.average.toFixed(1)}<span style={{ fontSize: "0.4em", color: "var(--on-dark-muted)" }}> / 5</span></span>
              <p>From {overall.count} reviews of our pieces and events. Every review is published.</p>
            </article>
          </div>
          <div className="stats-foot" {...reveal()}>
            <Link href="/insights" className="link-arrow">See all insights <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>

      {/* Latest feedback ------------------------------------------------------- */}
      <section className="section" aria-labelledby="voices-title">
        <div className="container">
          <div className="section-head" {...reveal()}>
            <div>
              <span className="eyebrow">In their words</span>
              <h2 id="voices-title">Latest feedback</h2>
            </div>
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

      {/* Closing call to action ----------------------------------------------- */}
      <section style={{ paddingInline: "clamp(10px, 1.6vw, 20px)" }} aria-labelledby="cta-title">
        <div className="cta-soft" {...reveal()}>
          <h2 id="cta-title">Make today count</h2>
          <p>Find a piece you&apos;ll reach for every day, or an event worth training for.</p>
          <div className="hero-actions">
            <Link href="/products" className="btn btn-primary">Explore the collection</Link>
            <Link href="/events" className="btn btn-ghost">Browse events</Link>
          </div>
        </div>
      </section>
    </>
  );
}
