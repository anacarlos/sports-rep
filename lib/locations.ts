// The places Podium holds events. Coordinates place each city on the locations map.
import { events, type SportsEvent } from "./catalog";
import { eventInfo } from "./guides";

export type Location = {
  slug: string;
  city: string;
  region: string;
  lat: number;
  lon: number;
  blurb: string;
  /** Label side on the map, so close cities (Bristol and Bath) don't overlap. */
  label?: "left" | "right";
};

const PLACES: Location[] = [
  { slug: "keswick", city: "Keswick", region: "Lake District, Cumbria", lat: 54.6, lon: -3.13, blurb: "Fells, lakes and long ridgelines. Our home for trail running.", label: "right" },
  { slug: "manchester", city: "Manchester", region: "Greater Manchester", lat: 53.48, lon: -2.24, blurb: "Floodlit five-a-side in Ancoats, raising money for local charities.", label: "right" },
  { slug: "bristol", city: "Bristol", region: "South West England", lat: 51.45, lon: -2.59, blurb: "Early swims in the harbour, with breakfast on the dock.", label: "left" },
  { slug: "bath", city: "Bath", region: "Somerset", lat: 51.38, lon: -2.36, blurb: "Cotswold lanes out to the coast and back, starting at the Royal Crescent.", label: "right" },
  { slug: "london", city: "London", region: "Greater London", lat: 51.51, lon: -0.13, blurb: "Grass-court tennis by the river, with lunch on the lawn.", label: "left" },
  { slug: "brighton", city: "Brighton", region: "East Sussex", lat: 50.82, lon: -0.14, blurb: "A flat, fast seafront half marathon with a sunrise start.", label: "left" },
];

export type LocationWithEvents = Location & { events: SportsEvent[]; gettingThere: [string, string][] };

export const locations: LocationWithEvents[] = PLACES.map((p) => {
  const here = events.filter((e) => e.city === p.city).sort((a, b) => a.date.localeCompare(b.date));
  return { ...p, events: here, gettingThere: here[0] ? eventInfo(here[0].slug)?.gettingThere ?? [] : [] };
});

/** Simple projection onto the map box (0–100 on each axis), north at the top. */
export function mapPoint(l: Location) {
  const LON = [-3.9, 0.5], LAT = [50.2, 55.2];
  const x = ((l.lon - LON[0]) / (LON[1] - LON[0])) * 100;
  const y = (1 - (l.lat - LAT[0]) / (LAT[1] - LAT[0])) * 100;
  return { x, y };
}
