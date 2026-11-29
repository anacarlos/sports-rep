import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FeedbackSection } from "@/components/FeedbackSection";
import { JsonLd } from "@/components/JsonLd";
import { Photo } from "@/components/Photo";
import { Stars } from "@/components/Stars";
import { events, formatDate, formatPrice, getEvent, SITE } from "@/lib/catalog";
import { getFeedbackFor, summarise } from "@/lib/feedback";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return events.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const event = getEvent((await params).slug);
  if (!event) return { title: "Event not found" };
  const description = `${formatDate(event.date)} in ${event.city}. ${event.description}`;
  return {
    title: `${event.name}, ${event.city}`,
    description,
    alternates: { canonical: `/events/${event.slug}` },
    openGraph: { type: "website", title: event.name, description, url: `/events/${event.slug}` },
  };
}

export default async function EventPage({ params }: { params: Params }) {
  const event = getEvent((await params).slug);
  if (!event) notFound();

  const { average, count } = summarise(await getFeedbackFor("event", event.slug));
  const fill = Math.round((event.registered / event.capacity) * 100);
  const left = event.capacity - event.registered;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SportsEvent",
          name: event.name,
          description: event.description,
          sport: event.sport,
          startDate: `${event.date}T${event.time}`,
          eventStatus: "https://schema.org/EventScheduled",
          eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
          image: `${SITE.url}${event.image}`,
          location: { "@type": "Place", name: event.venue, address: { "@type": "PostalAddress", addressLocality: event.city } },
          organizer: { "@type": "Organization", name: SITE.name, url: SITE.url },
          offers: { "@type": "Offer", price: event.price, priceCurrency: "EUR", availability: left > 0 ? "https://schema.org/InStock" : "https://schema.org/SoldOut", url: `${SITE.url}/events/${event.slug}` },
          maximumAttendeeCapacity: event.capacity,
          remainingAttendeeCapacity: left,
          ...(count > 0 && { aggregateRating: { "@type": "AggregateRating", ratingValue: average.toFixed(1), reviewCount: count } }),
        }}
      />

      <section className="section-tight">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <ol>
              <li><Link href="/">Home</Link></li>
              <li><Link href="/events">Events</Link></li>
              <li aria-current="page">{event.name}</li>
            </ol>
          </nav>

          <div className="detail-grid">
            <div className="detail-sticky">
              <div className="detail-media ratio-wide">
                <Photo src={event.image} alt={event.imageAlt} sizes="(max-width: 860px) 100vw, 560px" priority />
              </div>
            </div>

            <div className="detail-info">
              <div className="card-meta"><span className="tag">{event.sport}</span><span>{event.city}</span></div>
              <h1>{event.name}</h1>
              <a href="#feedback"><Stars value={average} count={count} /></a>
              <p className="lede">{event.description}</p>

              <dl className="facts">
                <div><dt>Date</dt><dd><time dateTime={`${event.date}T${event.time}`}>{formatDate(event.date)}</time></dd></div>
                <div><dt>Start</dt><dd>{event.time}</dd></div>
                <div><dt>Venue</dt><dd>{event.venue}</dd></div>
                <div><dt>Entry</dt><dd>{formatPrice(event.price)}</dd></div>
              </dl>

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem", marginBottom: 8 }}>
                  <span>{event.registered.toLocaleString("en-GB")} registered</span>
                  <span className="muted">{left.toLocaleString("en-GB")} of {event.capacity.toLocaleString("en-GB")} places left</span>
                </div>
                <div className="meter" role="img" aria-label={`${fill}% of places taken`}><span style={{ width: `${fill}%` }} /></div>
              </div>

              <div className="hero-actions" style={{ marginTop: 4 }}>
                <a href="#feedback" className="btn btn-primary">Leave feedback</a>
                <Link href="/events" className="btn btn-ghost">All events</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FeedbackSection targetType="event" targetSlug={event.slug} targetName={event.name} />
    </>
  );
}
