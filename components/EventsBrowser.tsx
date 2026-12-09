"use client";

import { useMemo, useState } from "react";
import { CITIES, filterEvents, SPORTS } from "@/lib/catalog";
import { EventCard } from "./Cards";
import { DownloadIcon } from "./CollectionBrowser";
import { ReadUrl, useSyncUrl } from "./UrlState";

const DEFAULTS = { sport: "All", city: "All" };

export function EventsBrowser() {
  const [sport, setSport] = useState(DEFAULTS.sport);
  const [city, setCity] = useState(DEFAULTS.city);
  const list = filterEvents({ sport, city });
  const params = useMemo(() => ({ sport, city }), [sport, city]);
  useSyncUrl(params, DEFAULTS);
  const exportQs = new URLSearchParams(Object.entries(params).filter(([k, v]) => v !== DEFAULTS[k as keyof typeof DEFAULTS])).toString();

  return (
    <>
      <ReadUrl onRead={(u) => { setSport(u.get("sport") ?? DEFAULTS.sport); setCity(u.get("city") ?? DEFAULTS.city); }} />
      <div className="chip-row" data-reveal="">
        <div className="chips" role="group" aria-label="Filter by sport">
          {["All", ...SPORTS].map((c) => (
            <button key={c} type="button" className="chip-btn" aria-pressed={sport === c} onClick={() => setSport(c)}>{c}</button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <label className="sr-only" htmlFor="city-select">City</label>
          <select id="city-select" className="select bordered" value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="All">All cities</option>
            {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <a className="export-btn" style={{ height: 44 }} href={`/api/export/events${exportQs ? `?${exportQs}` : ""}`} download><DownloadIcon />Export to CSV</a>
        </div>
      </div>
      <p className="sr-only" role="status">{list.length} {list.length === 1 ? "event" : "events"}</p>
      {list.length === 0 ? (
        <div className="empty">
          <h2>No events here yet</h2>
          <p style={{ marginBottom: 0 }}>Try another sport or city.</p>
        </div>
      ) : (
        <div className="grid-events">
          {list.map((e, i) => <EventCard key={e.slug} event={e} as="h2" priority={i < 2} />)}
        </div>
      )}
    </>
  );
}
