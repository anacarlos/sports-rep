// The places Podium holds events. Coordinates place each city on the locations map.
import { events, type SportsEvent } from "./catalog";
import { eventInfo } from "./guides";
import { ukPoint } from "./ukMap";

export type Location = {
  slug: string;
  city: string;
  region: string;
  lat: number;
  lon: number;
  blurb: string;
  /** The UK region (ITL1 code) it's in, so the map can shade it. */
  itl: string;
  /** Label side on the map, so close cities (Bristol and Bath) don't overlap. */
  label?: "left" | "right";
};

const PLACES: Location[] = [
  { slug: "keswick", city: "Keswick", region: "Lake District, Cumbria", lat: 54.6, lon: -3.13, itl: "TLD", blurb: "Fells, lakes and long ridgelines. Our home for trail running, by day and by head torch.", label: "right" },
  { slug: "york", city: "York", region: "North Yorkshire", lat: 53.96, lon: -1.08, itl: "TLE", blurb: "A flat 10K under the autumn trees, with hot apple juice at the end.", label: "right" },
  { slug: "manchester", city: "Manchester", region: "Greater Manchester", lat: 53.48, lon: -2.24, itl: "TLD", blurb: "Five-a-side in Ancoats, in late summer and again under the winter lights, raising money for local charities.", label: "right" },
  { slug: "birmingham", city: "Birmingham", region: "West Midlands", lat: 52.48, lon: -1.9, itl: "TLG", blurb: "Indoor doubles by the canal, whatever the weather.", label: "right" },
  { slug: "bristol", city: "Bristol", region: "South West England", lat: 51.45, lon: -2.59, itl: "TLK", blurb: "Early swims in the harbour, with breakfast on the dock.", label: "left" },
  { slug: "bath", city: "Bath", region: "Somerset", lat: 51.38, lon: -2.36, itl: "TLK", blurb: "Cotswold lanes for a gentle first 50 km, or 110 km out to the coast and back.", label: "right" },
  { slug: "london", city: "London", region: "Greater London", lat: 51.51, lon: -0.13, itl: "TLI", blurb: "Grass-court tennis by the river, with lunch on the lawn.", label: "right" },
  { slug: "brighton", city: "Brighton", region: "East Sussex", lat: 50.82, lon: -0.14, itl: "TLJ", blurb: "A flat, fast seafront half marathon in spring, and a cold dip on New Year's Day.", label: "left" },
];

export type LocationWithEvents = Location & { events: SportsEvent[]; gettingThere: [string, string][] };

export const locations: LocationWithEvents[] = PLACES.map((p) => {
  const here = events.filter((e) => e.city === p.city).sort((a, b) => a.date.localeCompare(b.date));
  return { ...p, events: here, gettingThere: here[0] ? eventInfo(here[0].slug)?.gettingThere ?? [] : [] };
});

/** Where a place sits on the UK map, as percentages of the map's width and height. */
export function mapPoint(l: { lat: number; lon: number }) {
  return ukPoint(l.lat, l.lon);
}
