import Link from "next/link";
import { eventDate, fillPct, money, type Product, type SportsEvent } from "@/lib/catalog";
import { FavoriteButton } from "./FavoriteButton";
import { Media } from "./Media";
import { Stars } from "./Stars";

type Rating = { average: number; count: number };

/** `priority` loads the photo straight away: use it for the first cards at the top of a page. */
export function ProductCard({ product, rating, as: H = "h3", priority }: { product: Product; rating?: Rating; as?: "h2" | "h3"; priority?: boolean }) {
  return (
    <article className="card">
      <Media tone={product.tone} photo={product.photo} credit priority={priority} className="portrait" ratio={4 / 5} sizes="(max-width: 600px) 50vw, (max-width: 1100px) 33vw, 340px">
        <span className="media-tag">{product.category}</span>
        <FavoriteButton slug={product.slug} name={product.name} />
      </Media>
      <div className="card-row">
        <H className="card-title"><Link href={`/products/${product.slug}`}>{product.name}</Link></H>
        <span style={{ fontSize: 15, whiteSpace: "nowrap" }}>{money(product.price)}</span>
      </div>
      <div className="card-sub">
        {rating && rating.count > 0 ? (
          <>
            <Stars value={rating.average} />
            <span>{rating.average.toFixed(1)} ({rating.count})</span>
          </>
        ) : (
          <span>No reviews yet</span>
        )}
      </div>
    </article>
  );
}

export function EventCard({ event, as: H = "h3", priority }: { event: SportsEvent; as?: "h2" | "h3"; priority?: boolean }) {
  const d = eventDate(event);
  const fill = fillPct(event);
  return (
    <article className="card" style={{ gap: 16 }}>
      <Media tone={event.tone} photo={event.photo} credit priority={priority} className="landscape" ratio={4 / 3} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 400px">
        <time className="date-chip" dateTime={event.date}><b>{d.day}</b><span>{d.mon}</span></time>
      </Media>
      <div className="event-meta">
        <span className="pill">{event.sport}</span>
        <span>{event.city} · {event.venue}</span>
      </div>
      <H className="card-title h-card"><Link href={`/events/${event.slug}`}>{event.name}</Link></H>
      <div className="capacity">
        <div className="track" role="img" aria-label={`${fill}% of ${event.unit} taken`}><span style={{ width: `${fill}%` }} /></div>
        <div className="capacity-row">
          <span>{event.sold.toLocaleString("en-GB")} of {event.capacity.toLocaleString("en-GB")} {event.unit}</span>
          <b>From {money(event.price)}</b>
        </div>
      </div>
    </article>
  );
}
