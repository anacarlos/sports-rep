import type { Metadata } from "next";
import Link from "next/link";
import { Media } from "@/components/Media";
import { eventDate, money } from "@/lib/catalog";
import { locations, mapPoint } from "@/lib/locations";
import { SHETLAND_BOX, UK_REGIONS, UK_VIEW } from "@/lib/ukMap";
import { pageMeta } from "@/lib/seo";

/** Region labels moved off the region's centre (map units), or null to leave a label out. */
const REGION_LABEL: Record<string, [number, number] | null> = {
  TLI: null, // London: the London pin names it.
  TLD: [356, 622], // North West, clear of Yorkshire
  TLE: [508, 588], // Yorkshire and the Humber
  TLJ: [545, 925], // South East, clear of Bath and Brighton
};
/** Shorter names where the full one won't fit. */
const REGION_NAME: Record<string, string> = {
  TLE: "Yorkshire & Humber",
};

export const metadata: Metadata = pageMeta({ title: "Event Locations: Brighton, London, Bath & More", path: "/locations", description: "Where Podium events happen: Brighton, Keswick, London, Bristol, Bath, Manchester, York and Birmingham. Venues, event dates, maps and how to get there." });

export default function LocationsPage() {
  const eventCount = locations.reduce((n, l) => n + l.events.length, 0);
  const active = new Set(locations.map((l) => l.itl));
  return (
    <section className="wrap page-top">
      <div className="page-intro">
        <Link href="/" className="back" style={{ marginBottom: 24 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          Back to home
        </Link>
        <p className="eyebrow">Where we meet</p>
        <h1 className="display h-page">Locations</h1>
        <p className="lede">{eventCount} events across {locations.length} places in England, from the Lake District fells to the south coast. Pick a place to see what&apos;s on and how to get there.</p>
      </div>

      <div className="loc-layout">
        <figure className="loc-map-wrap">
          <nav className="loc-map" aria-label="Map of locations" style={{ aspectRatio: `${UK_VIEW.width} / ${UK_VIEW.height}` }}>
            <svg className="loc-land" viewBox={`0 0 ${UK_VIEW.width} ${UK_VIEW.height}`} aria-hidden="true">
              {UK_REGIONS.map((r) => (
                <path key={r.code} d={r.d} className={active.has(r.code) ? "is-active" : undefined} />
              ))}
              <rect className="loc-inset" x={SHETLAND_BOX.x} y={SHETLAND_BOX.y} width={SHETLAND_BOX.width} height={SHETLAND_BOX.height} />
            </svg>
            {UK_REGIONS.filter((r) => REGION_LABEL[r.code] !== null).map((r) => {
              const [x, y] = REGION_LABEL[r.code] ?? r.label;
              return (
                <span key={r.code} className="loc-region" aria-hidden="true" style={{ left: `${(x / UK_VIEW.width) * 100}%`, top: `${(y / UK_VIEW.height) * 100}%` }}>
                  {REGION_NAME[r.code] ?? r.name}
                </span>
              );
            })}
            <span className="loc-inset-label" aria-hidden="true" style={{ left: `${((SHETLAND_BOX.x + SHETLAND_BOX.width) / UK_VIEW.width) * 100}%`, top: `${((SHETLAND_BOX.y + SHETLAND_BOX.height + 6) / UK_VIEW.height) * 100}%` }}>Shetland</span>
            {locations.map((l) => {
              const { x, y } = mapPoint(l);
              return (
                <a key={l.slug} href={`#${l.slug}`} className={`loc-pin label-${l.label ?? "right"}`} style={{ left: `${x}%`, top: `${y}%` }}>
                  <span className="loc-dot" aria-hidden="true" />
                  <span className="loc-name">{l.city}</span>
                </a>
              );
            })}
          </nav>
          <figcaption className="loc-caption">
            <ul className="loc-key">
              <li><span className="loc-key-region" aria-hidden="true" />Regions with Podium events</li>
              <li><span className="loc-key-dot" aria-hidden="true" />Event location</li>
            </ul>
            <p>The 12 UK regions (ITL1). Source: Office for National Statistics, licensed under the Open Government Licence v3.0. Contains OS data © Crown copyright and database right 2025.</p>
          </figcaption>
        </figure>

        <ol className="loc-list">
          {locations.map((l) => (
            <li key={l.slug} id={l.slug} className="loc-card" data-reveal="">
              {l.events[0] && <Media tone={l.events[0].tone} photo={l.events[0].photo} decorative ratio={16 / 7} className="loc-photo" sizes="(max-width: 900px) 100vw, 640px" />}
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
