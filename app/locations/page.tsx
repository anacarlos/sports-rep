import type { Metadata } from "next";
import Link from "next/link";
import { Media } from "@/components/Media";
import { eventDate, money } from "@/lib/catalog";
import { locations, mapPoint } from "@/lib/locations";

export const metadata: Metadata = {
  title: "Locations",
  description: "Where Podium events happen: Brighton, Keswick, London, Bristol, Bath and Manchester. Venues, dates and how to get there.",
  alternates: { canonical: "/locations" },
};

export default function LocationsPage() {
  const eventCount = locations.reduce((n, l) => n + l.events.length, 0);
  return (
    <section className="wrap page-top">
      <div className="page-intro" data-reveal="">
        <Link href="/" className="back" style={{ marginBottom: 24 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          Back to home
        </Link>
        <p className="eyebrow">Where we meet</p>
        <h1 className="display h-page">Locations</h1>
        <p className="lede">{eventCount} events across {locations.length} places in England, from the Lake District fells to the south coast. Pick a place to see what&apos;s on and how to get there.</p>
      </div>

      <div className="loc-layout">
        <div className="loc-map-wrap" data-reveal="">
          <nav className="loc-map" aria-label="Map of locations">
            <span className="loc-compass" aria-hidden="true">N ↑</span>
            {locations.map((l) => {
              const { x, y } = mapPoint(l);
              return (
                <a key={l.slug} href={`#${l.slug}`} className={`loc-pin label-${l.label ?? "right"}`} style={{ left: `${x}%`, top: `${y}%` }}>
                  <span className="loc-dot" aria-hidden="true" />
                  <span className="loc-name">{l.city}</span>
                </a>
              );
            })}
            <span className="loc-scale">Positions are approximate. Not to scale.</span>
          </nav>
        </div>

        <ol className="loc-list">
          {locations.map((l) => (
            <li key={l.slug} id={l.slug} className="loc-card" data-reveal="">
              {l.events[0] && <Media tone={l.events[0].tone} photo={l.events[0].photo} decorative className="loc-photo" sizes="(max-width: 900px) 100vw, 640px" />}
              <div className="loc-body">
                <div>
                  <p className="eyebrow" style={{ marginBottom: 8 }}>{l.region}</p>
                  <h2 className="display loc-city">{l.city}</h2>
                  <p className="loc-blurb">{l.blurb}</p>
                </div>
                <div>
                  <h3 className="plan-label">Events here</h3>
                  <ul className="loc-events">
                    {l.events.map((e) => {
                      const d = eventDate(e);
                      return (
                        <li key={e.slug}>
                          <Link href={`/events/${e.slug}`}>
                            <time className="loc-date" dateTime={e.date}><b>{d.day}</b><span>{d.mon}</span></time>
                            <span className="loc-event-text"><b>{e.name}</b><span>{e.sport} · {e.venue} · from {money(e.price)}</span></span>
                            <span aria-hidden="true">→</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
                {l.gettingThere.length > 0 && (
                  <div>
                    <h3 className="plan-label">Getting there</h3>
                    <dl className="info-list">
                      {l.gettingThere.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                    </dl>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
