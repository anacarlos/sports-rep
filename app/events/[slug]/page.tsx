import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AskStrip } from "@/components/AskPodium";
import { ProductCard } from "@/components/Cards";
import { EventEntry } from "@/components/EventEntry";
import { JsonLd } from "@/components/JsonLd";
import { Media } from "@/components/Media";
import { PrepPlan } from "@/components/PrepPlan";
import { Reviews } from "@/components/Reviews";
import { eventDate, events, getEvent, INCLUDED, photoUrl, scheduleFor, SITE } from "@/lib/catalog";
import { getFeedbackFor, summarise } from "@/lib/feedback";
import { eventInfo, eventTimes, kitFor, prepFor } from "@/lib/guides";
import { outfitForEvent } from "@/lib/outfits";
import { getRatings } from "@/lib/ratings";
import { fitDescription, pageMeta } from "@/lib/seo";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return events.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const e = getEvent((await params).slug);
  if (!e) return pageMeta({ title: "Event Not Found", description: "This Podium event doesn't exist or has finished.", index: false });
  return pageMeta({
    title: `${e.name} ${e.date.slice(0, 4)}, ${e.city}`,
    description: fitDescription([`${eventDate(e).long} at ${e.venue}, ${e.city}.`, e.description]),
    path: `/events/${e.slug}`,
  });
}

export default async function EventPage({ params }: { params: Params }) {
  const e = getEvent((await params).slug);
  if (!e) notFound();
  const d = eventDate(e);
  const { average, count } = summarise(await getFeedbackFor("event", e.slug));
  const info = eventInfo(e.slug);
  const kit = kitFor(e.slug);
  const outfit = outfitForEvent(e.slug);
  const productRatings = await getRatings("product");

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SportsEvent",
          name: e.name,
          description: e.description,
          sport: e.sport,
          startDate: eventTimes(e).raceStart.toISOString(),
          endDate: eventTimes(e).end.toISOString(),
          eventStatus: "https://schema.org/EventScheduled",
          eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
          location: { "@type": "Place", name: e.venue, address: { "@type": "PostalAddress", addressLocality: e.city, addressCountry: "GB" } },
          organizer: { "@type": "Organization", name: SITE.name, url: SITE.url },
          offers: { "@type": "Offer", price: e.price, priceCurrency: "GBP", availability: e.sold < e.capacity ? "https://schema.org/PreOrder" : "https://schema.org/SoldOut", url: `${SITE.url}/events/${e.slug}` },
          ...(e.photo && { image: photoUrl(e.photo, 1200) }),
          maximumAttendeeCapacity: e.capacity,
          remainingAttendeeCapacity: e.capacity - e.sold,
          ...(count > 0 && { aggregateRating: { "@type": "AggregateRating", ratingValue: average.toFixed(1), reviewCount: count } }),
        }}
      />
      <section className="wrap-wide edge" style={{ paddingTop: 4 }}>
        <Media tone={e.tone} photo={e.photo} credit className="event-hero" sizes="100vw" priority>
          <div className="shade" />
          <div className="copy">
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <span className="glass-pill">{e.sport}</span>
              <time className="glass-pill" dateTime={e.date}>{d.long}</time>
            </div>
            <h1>{e.name}</h1>
          </div>
        </Media>
      </section>

      <section className="wrap" style={{ paddingTop: "clamp(40px, 5vw, 72px)" }}>
        <Link href="/events" className="back">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          All events
        </Link>
        <div className="detail" style={{ gap: "clamp(32px, 5vw, 72px)" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 40 }} data-reveal="">
            <dl className="facts">
              <div><dt>Where</dt><dd>{e.venue}, {e.city}</dd></div>
              <div><dt>Format</dt><dd>{e.format}</dd></div>
              <div><dt>Field</dt><dd>{e.capacity.toLocaleString("en-GB")} {e.unit}</dd></div>
            </dl>
            <a href={`/events/${e.slug}/calendar`} download className="btn btn-ghost cal-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5" /></svg>
              Add to calendar
            </a>
            <p className="event-lede">{e.description}</p>
            <div>
              <h2 className="h-card" style={{ marginBottom: 12 }}>On the day</h2>
              <ol className="schedule">
                {scheduleFor(e).map(([t, l]) => <li key={t}><time>{t}</time><span>{l}</span></li>)}
              </ol>
            </div>
            <div>
              <h2 className="h-card" style={{ marginBottom: 16 }}>Included with entry</h2>
              <ul className="included">{(e.included ?? INCLUDED).map((i) => <li key={i}>{i}</li>)}</ul>
            </div>
          </div>
          <EventEntry slug={e.slug} name={e.name} dateLong={d.long} price={e.price} per={e.per} capacity={e.capacity} sold={e.sold} unit={e.unit} />
        </div>
      </section>

      <section id="plan" className="wrap section" aria-labelledby="plan-title" style={{ paddingBottom: 0 }}>
        <div className="head-row" data-reveal="">
          <div><p className="eyebrow">Before you go</p><h2 id="plan-title" className="display h-section">Plan your day</h2></div>
        </div>
        <div className="guide-grid" data-reveal="">
          {info && (
            <div>
              <h2 className="h-card" style={{ marginBottom: 12 }}>Getting there</h2>
              <dl className="info-list">
                {info.gettingThere.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              </dl>
            </div>
          )}
          <PrepPlan date={e.date} phases={prepFor(e)} />
          {info && (
            <div>
              <h2 className="h-card" style={{ marginBottom: 12 }}>Questions</h2>
              <div className="faq">
                {info.faqs.map(([q, a]) => (
                  <details key={q}><summary>{q}</summary><p>{a}</p></details>
                ))}
              </div>
            </div>
          )}
        </div>
        <AskStrip title="Something else on your mind?" text="Ask Podium about the course, travel, training or what to wear." draft={`About the ${e.name}: `} />
      </section>

      {kit.length > 0 && (
        <section className="wrap section" aria-labelledby="kit-title" style={{ paddingBottom: 0 }}>
          <div className="head-row" data-reveal="">
            <div><p className="eyebrow">Kit for the day</p><h2 id="kit-title" className="display h-section">What we&apos;d wear</h2></div>
            <Link href={outfit ? `/style-guides/${outfit.slug}` : "/products"} className="btn btn-ghost">{outfit ? "Read the full guide" : "View all pieces"}</Link>
          </div>
          <div className="grid-products" data-reveal="">
            {kit.map((p) => <ProductCard key={p.slug} product={p} rating={productRatings[p.slug]} />)}
          </div>
        </section>
      )}

      <section className="wrap section" aria-labelledby="vol-title" style={{ paddingBottom: 0 }}>
        <div className="vol-cta" data-reveal="">
          <div>
            <p className="eyebrow">Volunteer</p>
            <h2 id="vol-title">Help out on the day</h2>
            <p>Not racing? Join the crew that makes {e.name} happen. Most roles need no experience, and you&apos;re fed, briefed and thanked with a free entry after two events.</p>
          </div>
          <div className="hero-actions">
            <Link href={`/volunteer?event=${e.slug}#sign-up`} className="btn btn-glass">Volunteer at this event</Link>
          </div>
        </div>
      </section>

      <Reviews targetType="event" targetSlug={e.slug} prompt="Been before? Tell others what the day was like." />
    </>
  );
}
