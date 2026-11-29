import type { Metadata } from "next";
import Link from "next/link";
import { EventCard } from "@/components/Cards";
import { EVENT_SPORTS, filterEvents } from "@/lib/catalog";
import { getRatings, NO_RATING } from "@/lib/ratings";

export const metadata: Metadata = {
  title: "Events Calendar",
  description: "Signature half marathons, trail classics, tennis pro-ams, open-water swims and more. Reserve your place and read reviews.",
  alternates: { canonical: "/events" },
};

type SP = Promise<{ q?: string; sport?: string }>;

export default async function EventsPage({ searchParams }: { searchParams: SP }) {
  const { q = "", sport = "" } = await searchParams;
  const list = filterEvents({ q, sport });
  const ratings = await getRatings("event");
  const exportQs = new URLSearchParams(Object.entries({ q, sport }).filter(([, v]) => v)).toString();

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <ol><li><Link href="/">Home</Link></li><li aria-current="page">Events</li></ol>
          </nav>
          <Link href="/" className="back-link"><span aria-hidden="true">←</span> Back to home</Link>
          <h1>Events Calendar</h1>
          <p className="lede">Remarkable places, meticulous organisation and a community that shows up.</p>
        </div>
      </header>

      <section className="section-tight" aria-label="Events">
        <div className="container">
          <form className="filters filters-3" method="get" role="search" aria-label="Filter events">
            <div className="field field-wide">
              <label htmlFor="ef-q">Search</label>
              <input id="ef-q" name="q" type="search" className="input" defaultValue={q} placeholder="e.g. marathon, Milan, lake" />
            </div>
            <div className="field">
              <label htmlFor="ef-sport">Sport</label>
              <select id="ef-sport" name="sport" className="select" defaultValue={sport}>
                <option value="">All sports</option>
                {EVENT_SPORTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="filter-actions">
              <button type="submit" className="btn btn-primary">Apply</button>
              {(q || sport) && <Link href="/events" className="btn btn-ghost">Reset</Link>}
            </div>
          </form>

          <div className="toolbar">
            <p role="status">{list.length} {list.length === 1 ? "event" : "events"}{sport ? ` in ${sport}` : ""}{q ? ` matching “${q}”` : ""}</p>
            <a className="btn btn-ghost btn-sm" href={`/api/export/events${exportQs ? `?${exportQs}` : ""}`} download>
              Export to CSV
            </a>
          </div>

          {list.length ? (
            <div className="grid grid-events">
              {list.map((e) => <EventCard key={e.slug} event={e} rating={ratings[e.slug] ?? NO_RATING} headingLevel="h2" />)}
            </div>
          ) : (
            <div className="empty">
              <h2>No events found</h2>
              <p className="muted">Try another search or <Link href="/events" className="link-arrow">see the full calendar</Link>.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
