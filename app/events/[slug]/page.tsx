import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EventEntry } from "@/components/EventEntry";
import { JsonLd } from "@/components/JsonLd";
import { Media } from "@/components/Media";
import { Reviews } from "@/components/Reviews";
import { eventDate, events, getEvent, INCLUDED, photoUrl, SCHEDULES, SITE, startTime } from "@/lib/catalog";
import { getFeedbackFor, summarise } from "@/lib/feedback";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return events.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const e = getEvent((await params).slug);
  if (!e) return { title: "Event not found" };
  const description = `${eventDate(e).long}, ${e.venue}, ${e.city}. ${e.description}`;
  return {
    title: `${e.name}, ${e.city}`,
    description,
    alternates: { canonical: `/events/${e.slug}` },
    openGraph: { title: e.name, description, url: `/events/${e.slug}` },
  };
}

export default async function EventPage({ params }: { params: Params }) {
  const e = getEvent((await params).slug);
  if (!e) notFound();
  const d = eventDate(e);
  const { average, count } = summarise(await getFeedbackFor("event", e.slug));

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SportsEvent",
          name: e.name,
          description: e.description,
          sport: e.sport,
          startDate: `${e.date}T${startTime(e)}:00+00:00`,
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
            <p className="event-lede">{e.description}</p>
            <div>
              <h2 className="h-card" style={{ marginBottom: 12 }}>On the day</h2>
              <ol className="schedule">
                {SCHEDULES[e.sport].map(([t, l]) => <li key={t}><time>{t}</time><span>{l}</span></li>)}
              </ol>
            </div>
            <div>
              <h2 className="h-card" style={{ marginBottom: 16 }}>Included with entry</h2>
              <ul className="included">{INCLUDED.map((i) => <li key={i}>{i}</li>)}</ul>
            </div>
          </div>
          <EventEntry slug={e.slug} name={e.name} dateLong={d.long} price={e.price} per={e.per} capacity={e.capacity} sold={e.sold} unit={e.unit} />
        </div>
      </section>

      <Reviews targetType="event" targetSlug={e.slug} prompt="Been before? Tell others what the day was like." />
    </>
  );
}
