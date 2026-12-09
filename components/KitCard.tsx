import Link from "next/link";
import { eventDate, getEvent, getProduct, money } from "@/lib/catalog";
import type { Kit } from "@/lib/kitFields";
import { Media } from "./Media";

/** One kit: its name, the event it's for, a note, and the pieces in it. Used on profiles and on /kits. */
export function KitCard({ kit, children }: { kit: Kit; children?: React.ReactNode }) {
  const event = kit.event_slug ? getEvent(kit.event_slug) : undefined;
  const pieces = kit.product_slugs.map(getProduct).filter((p) => !!p);
  const d = event && eventDate(event);

  return (
    <article className="kit-card">
      <header className="kit-card-head">
        <div>
          <h3 className="kit-title">{kit.title}</h3>
          {event && d && (
            <p className="kit-event">
              For <Link href={`/events/${event.slug}`}>{event.name}</Link> <span className="muted">· {d.day} {d.mon} · {event.city}</span>
            </p>
          )}
        </div>
        {children}
      </header>
      {kit.note && <p className="kit-note">{kit.note}</p>}
      <ul className="kit-pieces">
        {pieces.map((p) => (
          <li key={p.slug}>
            <Link href={`/products/${p.slug}`} className="kit-piece">
              <Media tone={p.tone} photo={p.photo} sizes="120px" ratio={4 / 5} className="kit-thumb" decorative />
              <span className="kit-piece-name">{p.name}</span>
              <span className="muted kit-piece-meta">{p.category} · {money(p.price)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </article>
  );
}
