import Link from "next/link";
import { formatPrice, type Product, type SportsEvent } from "@/lib/catalog";
import { Photo } from "./Photo";
import { Stars } from "./Stars";

type Rating = { average: number; count: number };

export function ProductCard({ product, rating, headingLevel = "h3" }: { product: Product; rating?: Rating; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <article className="card">
      <div className="card-media ratio-portrait">
        <Photo src={product.image} alt={product.imageAlt} sizes="(max-width: 600px) 100vw, (max-width: 1100px) 50vw, 300px" />
      </div>
      <div className="card-body">
        <div className="card-meta">
          <span className="tag">{product.category}</span>
          <span>{product.sport}</span>
        </div>
        <H className="card-title">
          <Link href={`/products/${product.slug}`}>{product.name}</Link>
        </H>
        <div className="card-foot">
          <span className="price">{formatPrice(product.price)}</span>
          {rating && <Stars value={rating.average} count={rating.count} size={14} />}
        </div>
      </div>
    </article>
  );
}

export function EventCard({ event, rating, headingLevel = "h3" }: { event: SportsEvent; rating?: Rating; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  const d = new Date(event.date + "T12:00:00Z");
  const fill = Math.round((event.registered / event.capacity) * 100);
  const spotsLeft = event.capacity - event.registered;
  return (
    <article className="card">
      <div className="card-media ratio-wide">
        <Photo src={event.image} alt={event.imageAlt} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 380px" />
        <time className="date-chip" dateTime={event.date}>
          <b>{d.getUTCDate()}</b>
          <span>{d.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" })} {d.getUTCFullYear()}</span>
        </time>
      </div>
      <div className="card-body">
        <div className="card-meta">
          <span className="tag">{event.sport}</span>
          <span>{event.city}</span>
        </div>
        <H className="card-title">
          <Link href={`/events/${event.slug}`}>{event.name}</Link>
        </H>
        <p className="muted" style={{ fontSize: "0.9rem" }}>{event.venue}</p>
        <div style={{ marginTop: 6 }}>
          <div className="meter" role="img" aria-label={`${fill}% of places taken`}><span style={{ width: `${fill}%` }} /></div>
          <p className="muted" style={{ fontSize: "0.82rem", marginTop: 6 }}>
            {spotsLeft.toLocaleString("en-GB")} places left · {fill}% full
          </p>
        </div>
        <div className="card-foot">
          <span className="price">{formatPrice(event.price)}</span>
          {rating && <Stars value={rating.average} count={rating.count} size={14} />}
        </div>
      </div>
    </article>
  );
}
