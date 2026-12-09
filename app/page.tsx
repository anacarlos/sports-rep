import type { Metadata } from "next";
import Link from "next/link";
import { EventCard, ProductCard } from "@/components/Cards";
import { Media } from "@/components/Media";
import { ParallaxHero } from "@/components/ParallaxHero";
import { initials, reviewDate } from "@/components/Reviews";
import { Stars } from "@/components/Stars";
import { compact, filterEvents, getEvent, getProduct, type Photo } from "@/lib/catalog";
import { ratingsFrom } from "@/lib/ratings";
import { reveal } from "@/lib/reveal";
import { getSiteStats } from "@/lib/stats";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Podium: Sportswear for Running, Training & UK Sports Events", absolute: true, path: "/", description: "Considered sportswear for running, training, tennis and swimming, plus small-field UK races and events. Shop the collection and enter your next event." });

/** "Make today count" backdrop: a runner on a grassy ridge above the clouds. */
const CTA_PHOTO: Photo = {
  id: "1530143311094-34d807799e8f",
  alt: "A runner on a grassy mountain ridge above a sea of clouds",
  author: "Alessio Soggetti",
  username: "asoggetti",
};

/** Volunteers in matching tees at an event. */
const VOLUNTEER_PHOTO: Photo = {
  id: "1560220604-1985ebfe28b1",
  alt: "Three volunteers in yellow Volunteers T-shirts watching an event from behind a barrier",
  author: "Rashpal Singh",
  username: "rashpalsingh",
};

/** Hero photo: friends running together along a beach. Unsplash lists it under its own account. */
const HERO_PHOTO: Photo = {
  id: "1540539234-c14a20fb7c7b",
  alt: "A group of friends running together along a sandy beach on a bright morning",
  author: "Unsplash",
  username: "unsplash",
};

const icon = (children: React.ReactNode) => (
  <span className="trust-icon" aria-hidden="true">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">{children}</svg>
  </span>
);

/* Smooth path through points (Catmull-Rom → Bézier), as in the design. */
function smoothPath(values: number[], w: number, h: number, padT: number, padB: number, min = Math.min(...values), max = Math.max(...values)) {
  const pts = values.map((v, i) => [(i / (values.length - 1)) * w, padT + (1 - (v - min) / (max - min || 1)) * (h - padT - padB)]);
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1.map((n) => n.toFixed(1))} ${c2.map((n) => n.toFixed(1))} ${p2.map((n) => n.toFixed(1))}`;
  }
  return d;
}

export default async function Home() {
  const s = await getSiteStats();
  const productRatings = ratingsFrom(s.feedback, "product");
  const featured = ["ridge-trail-shell", "stride-long-sleeve", "contour-tight", "baseline-court-polo"].map((slug) => getProduct(slug)!);
  const upcoming = filterEvents({}).slice(0, 3);
  const line = smoothPath(s.pieces, 300, 110, 10, 4, 0);
  const C46 = 2 * Math.PI * 46;
  const distMax = Math.max(1, ...s.dist.map((d) => d.count));

  return (
    <>
      {/* Hero */}
      <section className="edge" style={{ paddingTop: 4 }} aria-labelledby="hero-title">
        <ParallaxHero className="hero">
          <Media tone={2} photo={HERO_PHOTO} credit priority sizes="(max-width: 640px) 1px, (max-width: 1100px) 160vw, 100vw" className="hero-media" focus="50% 22%" />
          <div className="hero-shade" />
          <div className="hero-copy">
            <h1 id="hero-title">Move well. Feel better.</h1>
            <p>Considered sportswear and curated events, made for the way you actually move.</p>
            <div className="hero-actions">
              <Link href="/products" className="btn btn-glass">Shop the collection</Link>
              <Link href="/events" className="btn btn-glass-dark">Find an event</Link>
            </div>
          </div>
        </ParallaxHero>
      </section>

      {/* Trust bar */}
      <section className="wrap" aria-label="At a glance" {...reveal()}>
        <ul className="trust">
          <li>{icon(<polygon points="12,3 14.6,9 21,9.3 16,13.5 17.7,20 12,16.4 6.3,20 8,13.5 3,9.3 9.4,9" />)}<div><div className="trust-value">{s.rating.toFixed(1)} / 5</div><div className="trust-label">Community rating</div></div></li>
          <li>{icon(<path d="M4 5h16v11H9l-5 4z" />)}<div><div className="trust-value">{s.reviews.toLocaleString("en-GB")}</div><div className="trust-label">Community reviews</div></div></li>
          <li>{icon(<path d="M8 4L3 8l3 3 2-1v10h8V10l2 1 3-3-5-4c-1 1.4-2.3 2-4 2s-3-.6-4-2z" />)}<div><div className="trust-value">{s.productCount} pieces</div><div className="trust-label">In the collection</div></div></li>
          <li>{icon(<><path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>)}<div><div className="trust-value">{s.eventCount} events</div><div className="trust-label">Across {s.cityCount} cities</div></div></li>
        </ul>
      </section>

      {/* Two ways in */}
      <section className="wrap" style={{ paddingTop: "clamp(64px, 8vw, 112px)" }} aria-labelledby="ways-title">
        <div className="ways-head" {...reveal()}>
          <p className="eyebrow">Two ways in</p>
          <h2 id="ways-title" className="display h-lead">Clothes for the work. Days worth training for.</h2>
        </div>
        <div className="cta cta-photo" {...reveal()}>
          <Media tone={3} photo={CTA_PHOTO} credit className="cta-media" sizes="(max-width: 1440px) 100vw, 1440px" focus="70% 45%" />
          <div className="cta-shade" aria-hidden="true" />
          <div className="cta-copy">
            <h2 id="cta-title">Make today count</h2>
            <p>Find a piece that earns its place, or a start line worth getting up early for.</p>
            <div className="hero-actions">
              <Link href="/products" className="btn btn-glass">Shop the collection</Link>
              <Link href="/events" className="btn btn-glass-dark">Browse events</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="wrap section" aria-labelledby="featured-title">
        <div className="head-row" {...reveal()}>
          <div><p className="eyebrow">Featured</p><h2 id="featured-title" className="display h-section">Pieces we reach for</h2></div>
          <Link href="/products" className="btn btn-ghost">View all pieces</Link>
        </div>
        <div className="grid-products" {...reveal()}>
          {featured.map((p) => <ProductCard key={p.slug} product={p} rating={productRatings[p.slug]} />)}
        </div>
      </section>

      {/* Upcoming */}
      <section className="band section" aria-labelledby="upcoming-title">
        <div className="wrap">
          <div className="head-row" {...reveal()}>
            <div><p className="eyebrow">Upcoming</p><h2 id="upcoming-title" className="display h-section">Days worth training for</h2></div>
            <Link href="/events" className="btn btn-ghost">All events</Link>
          </div>
          <div className="grid-events" {...reveal()}>
            {upcoming.map((e) => <EventCard key={e.slug} event={e} />)}
          </div>
        </div>
      </section>

      {/* What keeps us moving */}
      <section className="edge" style={{ paddingTop: "var(--edge)" }} aria-labelledby="stats-title">
        <div className="wrap-wide dark-band">
          <div className="head-row" {...reveal()}>
            <h2 id="stats-title" className="display h-lead">What keeps us moving</h2>
            <p>A year of pieces worn, races run and notes from the people who did both.</p>
          </div>
          <div className="stat-grid" {...reveal()}>
            <div className="stat">
              <span className="stat-label">Pieces sold, last 12 months</span>
              <span className="stat-value">{compact(s.piecesTotal)}</span>
              <svg className="stat-foot" viewBox="0 0 300 110" preserveAspectRatio="none" style={{ width: "100%", height: 120, display: "block" }} role="img"
                aria-label={`Monthly pieces sold, rising from ${s.pieces[0].toLocaleString("en-GB")} in December 2025 to ${s.pieces[11].toLocaleString("en-GB")} in November 2026.`}>
                <defs>
                  <linearGradient id="hsA" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#E8B6A2" /><stop offset="1" stopColor="#989752" /></linearGradient>
                  <linearGradient id="hsF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E8B6A2" stopOpacity=".38" /><stop offset="1" stopColor="#989752" stopOpacity="0" /></linearGradient>
                </defs>
                <path d={`${line} L300,110 L0,110 Z`} fill="url(#hsF)" />
                <path d={line} fill="none" stroke="url(#hsA)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
            <div className="stat">
              <span className="stat-label">Reviews rated five stars</span>
              <div className="stat-foot" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
                <span className="stat-value">{Math.round(s.fiveStarShare * 100)}%</span>
                <svg width="124" height="124" viewBox="0 0 124 124" style={{ flex: "none" }} aria-hidden="true">
                  <defs><linearGradient id="hsD" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E8B6A2" /><stop offset="1" stopColor="#989752" /></linearGradient></defs>
                  <circle cx="62" cy="62" r="46" fill="none" stroke="rgba(239,240,242,.1)" strokeWidth="12" />
                  <circle cx="62" cy="62" r="46" fill="none" stroke="url(#hsD)" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${(C46 * s.fiveStarShare).toFixed(1)} ${C46.toFixed(1)}`} transform="rotate(-90 62 62)" />
                </svg>
              </div>
            </div>
            <div className="stat">
              <span className="stat-label">Average event fill</span>
              <span className="stat-value">{s.avgFill}%</span>
              <div className="stat-foot mini-bars" role="img" aria-label={`Places taken per event: ${s.fills.join("%, ")}%.`}>
                {s.fills.map((f, i) => <div key={i} style={{ height: `${f}%` }} />)}
              </div>
            </div>
            <div className="stat">
              <span className="stat-label">Average rating</span>
              <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
                <span className="stat-value">{s.rating.toFixed(1)}</span>
                <span aria-hidden="true" style={{ fontSize: 18, letterSpacing: 2, color: "var(--sage)" }}>★★★★★</span>
              </div>
              <ul className="stat-foot dist" style={{ listStyle: "none", margin: "auto 0 0", padding: 0 }} aria-label="Rating breakdown">
                {s.dist.map((d) => (
                  <li key={d.stars} className="dist-row" aria-label={`${d.stars} stars: ${d.count} reviews`}>
                    <span aria-hidden="true">{d.stars}</span>
                    <div className="dist-track" aria-hidden="true"><div className="dist-fill" style={{ width: `${Math.round((d.count / distMax) * 100)}%` }} /></div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Recent reviews */}
      <section className="wrap section" aria-labelledby="words-title">
        <div className="head-row" {...reveal()}>
          <div><p className="eyebrow">Recent reviews</p><h2 id="words-title" className="display h-section">In their words</h2></div>
          <p className="muted" style={{ fontSize: 14 }}><Stars value={s.rating} /> {s.rating.toFixed(1)} from {s.reviews} reviews</p>
        </div>
        <ul className="grid-reviews" {...reveal()}>
          {s.feedback.slice(0, 3).map((r) => {
            const target = r.targetType === "product" ? getProduct(r.targetSlug) : getEvent(r.targetSlug);
            return (
              <li key={r.id}>
                <article className="review-card">
                  <div className="meta"><span style={{ fontSize: 15 }}><Stars value={r.rating} /></span><time dateTime={r.createdAt}>{reviewDate(r.createdAt)}</time></div>
                  <blockquote>{r.body}</blockquote>
                  <div className="who">
                    <span className="avatar" aria-hidden="true">{initials(r.name)}</span>
                    <div><b>{r.name}</b>{target && <Link href={`/${r.targetType}s/${r.targetSlug}`}>{target.name}</Link>}</div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Volunteer */}
      <section className="edge" aria-labelledby="vol-title" style={{ paddingBottom: "var(--edge)" }}>
        <div className="wrap-wide vol-feature" {...reveal()}>
          <Media tone={3} photo={VOLUNTEER_PHOTO} credit className="vol-feature-photo" sizes="(max-width: 860px) 100vw, 50vw" focus="50% 40%" />
          <div className="vol-feature-copy">
            <p className="eyebrow">Volunteer</p>
            <h2 id="vol-title" className="display h-section">Be part of the day</h2>
            <p className="vol-feature-lede">Every Podium event runs on volunteers. Marshal a course, cheer at a water station or hand out medals at the finish. No experience needed for most roles.</p>
            <ul className="vol-feature-perks">
              <li><span aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M8 4L3 8l3 3 2-1v10h8V10l2 1 3-3-5-4c-1 1.4-2.3 2-4 2s-3-.6-4-2z" /></svg></span>A volunteer tee to keep</li>
              <li><span aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 11h14a0 0 0 010 0v1a6 6 0 01-6 6h-2a6 6 0 01-6-6v-1zM18 12h1.5a2 2 0 010 4H17M8 4v3M12 3v4" /></svg></span>Breakfast or lunch on the day</li>
              <li><span aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 8h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4z" /><path d="M14 8v10" strokeDasharray="2 2" /></svg></span>A free entry after two events</li>
            </ul>
            <div className="vol-feature-actions">
              <Link href="/volunteer" className="btn btn-ink">Volunteer with us</Link>
              <Link href="/volunteer#roles" className="btn btn-line">See the roles</Link>
            </div>
          </div>
        </div>
      </section>

    </>
  );
}
