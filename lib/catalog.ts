// Catalogue for products and events (from the Claude Design export "Podium.dc.html").
// Demo content: swap for a CMS or database later.

export const CATEGORIES = ["Run", "Train", "Court", "Swim", "Cycle", "Layers"] as const;
export type Category = (typeof CATEGORIES)[number];

export type Product = {
  slug: string;
  name: string;
  category: Category;
  price: number; // GBP
  colours: ColourName[];
  description: string;
  features: string[];
  /** Placeholder tone (0–3) until real photography arrives. */
  tone: number;
  /** Photo shown for the piece; the tone panel shows while it loads. */
  photo?: Photo;
  /** Units sold per month, Dec 2025 → Nov 2026. Demo data. */
  monthlyUnits: number[];
};

export type SportsEvent = {
  slug: string;
  name: string;
  sport: Sport;
  city: string;
  venue: string;
  date: string; // ISO
  capacity: number;
  sold: number;
  unit: "places" | "players" | "swimmers" | "riders" | "teams";
  price: number; // GBP
  per: string;
  format: string;
  description: string;
  tone: number;
  photo?: Photo;
};

/** A free Unsplash photo, hotlinked from Unsplash's CDN and credited to the photographer. */
export type Photo = { id: string; alt: string; author: string; username: string };

export const SITE = {
  name: "Podium",
  wordmark: "podium",
  tagline: "Considered sportswear and curated events.",
  description:
    "Considered sportswear and curated events, made for the way you actually move. Shop pieces for running, training, court and water, enter small-field races and read honest reviews.",
  url: siteUrl(),
};

/**
 * The site's public address, used for canonical links, the sitemap and link previews.
 * NEXT_PUBLIC_SITE_URL wins if set (for example a custom domain). On Vercel, every deploy, previews
 * included, uses the production address, which Vercel provides by itself. Locally it's localhost.
 */
function siteUrl() {
  const set = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (set) return set.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const COLOURS = {
  Sand: "#D8C5AC", Olive: "#8B8524", Ink: "#15170F", Blush: "#E8B6A2", Umber: "#4F2C22",
  Mist: "#EFF0F2", Sage: "#989752", Rose: "#C8917F", Stone: "#7A7F7C", Cream: "#EDDFCC",
} as const;
export type ColourName = keyof typeof COLOURS;

export const SIZES = ["XS", "S", "M", "L", "XL"] as const;

export const MONTHS = ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
export const MONTH_YEARS = MONTHS.map((m, i) => `${m} ${i === 0 ? 2025 : 2026}`);

// Demo sales model: each category's yearly units follow the same seasonal shape,
// split between that category's pieces.
const SEASON = [2.6, 2.9, 3.1, 3.4, 3.3, 3.9, 4.2, 4.4, 4.1, 4.6, 5.2, 6.5];
const SEASON_TOTAL = SEASON.reduce((a, b) => a + b, 0);
const CATEGORY_UNITS: Record<Category, number> = { Run: 18320, Train: 10120, Court: 6750, Layers: 5780, Cycle: 4340, Swim: 2890 };
function units(category: Category, share: number) {
  return SEASON.map((s) => Math.round((CATEGORY_UNITS[category] * share * s) / SEASON_TOTAL));
}

export const products: Product[] = [
  {
    slug: "stride-long-sleeve", name: "Stride Long Sleeve", category: "Run", price: 68, colours: ["Sand", "Olive", "Ink"], tone: 0,
    description: "A merino-blend long sleeve that regulates on cold starts and stays fresh for days. Flatlock seams, a slightly dropped hem and thumb loops that stay out of the way.",
    features: ["Merino and recycled nylon, 160 gsm", "Odour-resistant, machine washable", "Reflective trim at the back neck"],
    monthlyUnits: units("Run", 0.38),
  },
  {
    slug: "contour-tight", name: "Contour Tight", category: "Train", price: 88, colours: ["Ink", "Umber", "Sage"], tone: 1,
    description: "Compressive where it helps and soft everywhere else. A high, wide waistband that doesn’t roll, with a zip pocket sized for a phone and a key.",
    features: ["Brushed recycled polyamide", "Four-way stretch, squat-proof", "Back zip pocket"],
    monthlyUnits: units("Train", 1),
  },
  {
    slug: "baseline-court-polo", name: "Baseline Court Polo", category: "Court", price: 74, colours: ["Mist", "Cream", "Ink"], tone: 2,
    description: "A modern court polo in airy piqué with a soft, unstructured collar. Cut for reach and serve without riding up.",
    features: ["Organic cotton and Tencel piqué", "Vented side seams", "Mother-of-pearl buttons"],
    monthlyUnits: units("Court", 0.58),
  },
  {
    slug: "ridge-trail-shell", name: "Ridge Trail Shell", category: "Run", price: 185, colours: ["Olive", "Stone", "Ink"], tone: 3,
    description: "A 210 g waterproof shell that packs into its own chest pocket. Fully taped, with a helmet-compatible hood and pit zips for long climbs.",
    features: ["3-layer recycled membrane, 20k/20k", "Packs into chest pocket", "Taped seams, adjustable hood"],
    monthlyUnits: units("Run", 0.27),
  },
  {
    slug: "tidal-swim-suit", name: "Tidal Swim Suit", category: "Swim", price: 92, colours: ["Ink", "Rose", "Sage"], tone: 0,
    description: "Chlorine-resistant and quick to dry, with a supportive racer back for open water and lane sessions alike.",
    features: ["Chlorine-resistant recycled fibre", "UPF 50+", "Fully lined front"],
    monthlyUnits: units("Swim", 1),
  },
  {
    slug: "cadence-cycling-jersey", name: "Cadence Cycling Jersey", category: "Cycle", price: 110, colours: ["Sand", "Umber", "Ink"], tone: 1,
    description: "A lightweight jersey with three deep rear pockets and a hidden zip pocket. Mesh side panels for hot climbs.",
    features: ["Recycled polyester, mesh panels", "Three rear pockets plus zip pocket", "Silicone hem gripper"],
    monthlyUnits: units("Cycle", 1),
  },
  {
    slug: "rest-day-crew", name: "Rest Day Crew", category: "Layers", price: 95, colours: ["Cream", "Stone", "Sage"], tone: 2,
    description: "A heavyweight loopback crew for the drive home and the day after. Garment dyed for a soft, lived-in hand.",
    features: ["Organic cotton loopback, 420 gsm", "Garment dyed", "Relaxed fit"],
    monthlyUnits: units("Layers", 0.62),
  },
  {
    slug: "ease-short-5", name: "Ease Short 5\"", category: "Run", price: 58, colours: ["Ink", "Olive", "Blush"], tone: 3,
    description: "A light, quiet running short with a soft brief liner and a rear pocket that holds a gel without bouncing.",
    features: ["Recycled ripstop, 82 g", "Built-in brief liner", "Rear zip pocket"],
    monthlyUnits: units("Run", 0.35),
  },
  {
    slug: "rally-pleated-skirt", name: "Rally Pleated Skirt", category: "Court", price: 78, colours: ["Mist", "Ink", "Blush"], tone: 0,
    description: "Sharp pleats that hold their shape, with built-in shorts and ball pockets on both legs.",
    features: ["Recycled polyester twill", "Built-in shorts, ball pockets", "Pleats set for life"],
    monthlyUnits: units("Court", 0.42),
  },
  {
    slug: "drift-packable-vest", name: "Drift Packable Vest", category: "Layers", price: 120, colours: ["Sand", "Ink", "Olive"], tone: 1,
    description: "A warm, packable vest with recycled synthetic fill that keeps insulating when damp.",
    features: ["Recycled synthetic insulation", "Packs into hand pocket", "Water-repellent finish"],
    monthlyUnits: units("Layers", 0.38),
  },
];

export const SPORTS = ["Running", "Trail", "Tennis", "Swim", "Cycling", "Football"] as const;
export type Sport = (typeof SPORTS)[number];

export const events: SportsEvent[] = [
  {
    slug: "coastal-half-marathon", name: "Coastal Half Marathon", sport: "Running", city: "Brighton", venue: "Madeira Drive", date: "2027-03-14",
    capacity: 2400, sold: 1984, unit: "places", price: 48, per: "per runner", format: "21.1 km, road", tone: 3,
    description: "A flat, fast loop along the seafront with a sunrise start, pacers every five minutes and a calm race village at the finish.",
  },
  {
    slug: "ridgeline-trail-30k", name: "Ridgeline Trail 30K", sport: "Trail", city: "Keswick", venue: "Lake District", date: "2027-04-10",
    capacity: 600, sold: 431, unit: "places", price: 62, per: "per runner", format: "30 km, 1,400 m ascent", tone: 0,
    description: "Fell paths, two summits and a long descent to the lake. Fully waymarked, marshalled checkpoints and hot food at the finish.",
  },
  {
    slug: "grass-court-pro-am", name: "Grass Court Pro-Am", sport: "Tennis", city: "London", venue: "Riverside Lawn Club", date: "2027-06-05",
    capacity: 64, sold: 52, unit: "players", price: 240, per: "per player", format: "Doubles, round-robin", tone: 1,
    description: "Pair up with a touring professional for a day of round-robin doubles on grass, followed by lunch on the lawn.",
  },
  {
    slug: "dawn-open-water-mile", name: "Dawn Open-Water Mile", sport: "Swim", city: "Bristol", venue: "Harbourside Dock", date: "2027-06-19",
    capacity: 300, sold: 176, unit: "swimmers", price: 38, per: "per swimmer", format: "1.6 km, open water", tone: 2,
    description: "A quiet, early mile in the harbour with kayak support, warm changing tents and breakfast on the dock afterwards.",
  },
  {
    slug: "hill-and-coast-sportive", name: "Hill & Coast Sportive", sport: "Cycling", city: "Bath", venue: "Royal Crescent", date: "2027-07-18",
    capacity: 900, sold: 538, unit: "riders", price: 55, per: "per rider", format: "110 km, rolling", tone: 3,
    description: "Rolling Cotswold lanes out to the coast and back, with two feed stations, mechanical support and a long lunch.",
  },
  {
    slug: "goals-for-good-five-a-side", name: "Goals for Good Five-a-side", sport: "Football", city: "Manchester", venue: "Ancoats Pitches", date: "2027-09-04",
    capacity: 32, sold: 21, unit: "teams", price: 120, per: "per team", format: "Five-a-side, charity", tone: 0,
    description: "A full day of five-a-side for local charities. Every entry fee goes to the partner causes, with a final under the lights.",
  },
];

export const SCHEDULES: Record<Sport, [string, string][]> = {
  Running: [["07:00", "Race village opens"], ["08:15", "Warm-up with our coaches"], ["09:00", "Start, waves every four minutes"], ["12:30", "Finish line closes"]],
  Trail: [["06:30", "Registration and kit check"], ["07:30", "Course briefing"], ["08:00", "Start"], ["15:00", "Final cut-off"]],
  Tennis: [["09:00", "Arrival and coffee"], ["10:00", "Round-robin doubles"], ["13:00", "Lunch on the lawn"], ["15:30", "Finals"]],
  Swim: [["05:30", "Registration"], ["06:15", "Water acclimatisation"], ["06:45", "Start"], ["08:00", "Breakfast on the dock"]],
  Cycling: [["07:00", "Sign-on"], ["08:00", "Rolling start"], ["11:30", "Feed station at 60 km"], ["15:00", "Finish and recovery"]],
  Football: [["09:00", "Team check-in"], ["10:00", "Group stage"], ["14:00", "Knockout rounds"], ["16:30", "Final and presentation"]],
};

export const INCLUDED = ["Timed entry and results", "podium finisher tee", "Recovery area with physio", "Photos from the day"];

export const CITIES = Array.from(new Set(events.map((e) => e.city)));

/* ---------------------------------------------------------------- photos */
// Chosen from Unsplash's free licence (not Unsplash+) and checked by eye. Alt text describes what is in each photo.
const PHOTOS: Record<string, Photo> = {
  "stride-long-sleeve": { id: "1620354867501-a6908cf18841", alt: "Runner in a grey long-sleeve top and black tights jogging along a park path", author: "Alen Kajtezovic", username: "alenkajtezovic" },
  "contour-tight": { id: "1606903037631-f09fd0bd74b4", alt: "Woman in mauve leggings and sports top stepping through a workout", author: "Julia Rekamie", username: "juliarekamie" },
  "baseline-court-polo": { id: "1688138344547-cddf551412a9", alt: "Tennis player in a white top and cap holding a racket on a hard court", author: "Dmytro Lutsenko", username: "deemsey_dee" },
  "ridge-trail-shell": { id: "1603047485681-e8cd5cf1723d", alt: "Man in an olive green shell jacket standing in a sunlit forest", author: "Philip Myrtorp", username: "philipmyr" },
  "tidal-swim-suit": { id: "1585924756944-b82af627eca9", alt: "Woman in a one-piece swimsuit standing in calm water", author: "Kate M", username: "katesartport" },
  "cadence-cycling-jersey": { id: "1615387362883-bc09da7b4c0c", alt: "Cyclist in a fitted long-sleeve jersey riding a road bike", author: "Munbaik Cycling Clothing", username: "munbaik_cycling" },
  "rest-day-crew": { id: "1578587018452-892bacefd3f2", alt: "Woman in a relaxed orange crew-neck sweatshirt", author: "Matas Katinas", username: "matuxee" },
  "ease-short-5": { id: "1554139844-af2fc8ad3a3a", alt: "Runner in black shorts and a T-shirt running along a city pavement", author: "Florian Kurrasch", username: "flnkrs" },
  "rally-pleated-skirt": { id: "1712869456131-f20d945004cd", alt: "Tennis player in a white pleated skirt standing by the net", author: "Andre Portolesi", username: "andreportolesi" },
  "drift-packable-vest": { id: "1513349926484-3557f5c051ba", alt: "Hiker in a blue puffer vest looking out over a misty forest", author: "Colter Olmstead", username: "colterolmstead" },
  "coastal-half-marathon": { id: "1777788613992-5f2655a97e72", alt: "A large field of runners filling the road during a city race", author: "Daniel Stiel", username: "danielstiel" },
  "ridgeline-trail-30k": { id: "1594882645126-14020914d58d", alt: "Trail runner silhouetted on a rocky ridge at sunset", author: "Venti Views", username: "ventiviews" },
  "grass-court-pro-am": { id: "1780663694325-185fb7bd5df4", alt: "Tennis match on a grass court with spectators in the stands", author: "AJ Alao", username: "ajalao" },
  "dawn-open-water-mile": { id: "1438029071396-1e831a7fa6d8", alt: "Swimmer doing front crawl in open water", author: "Todd Quackenbush", username: "toddquackenbush" },
  "hill-and-coast-sportive": { id: "1673890704132-9573476ac27c", alt: "Group of cyclists riding a country lane between dry-stone walls", author: "Fat Lads", username: "fatladattheback" },
  "goals-for-good-five-a-side": { id: "1487466365202-1afdb86c764e", alt: "Floodlit artificial football pitch at night", author: "Jonathan Petersson", username: "grizzlybear" },
};
for (const p of products) p.photo = PHOTOS[p.slug];
for (const e of events) e.photo = PHOTOS[e.slug];

const UTM = "utm_source=podium&utm_medium=referral";
/**
 * A resized photo from Unsplash's CDN (AVIF or WebP when the browser supports them).
 * With `ratio` (width / height) the photo is cropped to that shape, around `focus` ("50% 20%") when given.
 */
export function photoUrl(p: Photo, w: number, ratio?: number, focus?: string) {
  let url = `https://images.unsplash.com/photo-${p.id}?auto=format&fit=crop&w=${w}&q=72`;
  if (ratio) {
    url += `&h=${Math.round(w / ratio)}`;
    const [x, y] = (focus ?? "").split(/\s+/).map((v) => parseFloat(v) / 100);
    if (Number.isFinite(x) && Number.isFinite(y)) url += `&crop=focalpoint&fp-x=${x}&fp-y=${y}`;
  }
  return url;
}
export const photoCredit = (p: Photo) => ({
  author: p.author,
  profile: `https://unsplash.com/@${p.username}?${UTM}`,
  unsplash: `https://unsplash.com/?${UTM}`,
});

/* ---------------------------------------------------------------- helpers */

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const getEvent = (slug: string) => events.find((e) => e.slug === slug);

export const money = (n: number) => "£" + n.toLocaleString("en-GB");
export const compact = (n: number) =>
  n >= 1000 ? new Intl.NumberFormat("en-GB", { notation: "compact", maximumFractionDigits: 1 }).format(n).toLowerCase() : String(n);

export function eventDate(e: SportsEvent) {
  const d = new Date(e.date + "T12:00:00Z");
  return {
    day: String(d.getUTCDate()).padStart(2, "0"),
    mon: d.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" }),
    short: d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }),
    long: d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }),
  };
}
export const fillPct = (e: SportsEvent, extra = 0) => Math.round((Math.min(e.capacity, e.sold + extra) / e.capacity) * 100);
export const unitsSold = (p: Product) => p.monthlyUnits.reduce((a, b) => a + b, 0);

const norm = (s: string) => s.toLocaleLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
export function matches(haystack: string[], query: string) {
  const terms = norm(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return true;
  const text = norm(haystack.join(" "));
  return terms.every((t) => text.includes(t));
}

/** Filter + sort products. `ratings` (slug → average) is needed for "rating" sort. */
export function filterProducts(opts: { q?: string; category?: string; sort?: string }, ratings: Record<string, number> = {}) {
  const { q = "", category = "", sort = "featured" } = opts;
  let list = products.filter(
    (p) => (!category || category === "All" || p.category === category) && matches([p.name, p.category, p.description, ...p.colours], q),
  );
  if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
  if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
  if (sort === "rating") list = [...list].sort((a, b) => (ratings[b.slug] ?? 0) - (ratings[a.slug] ?? 0));
  return list;
}

export function filterEvents(opts: { q?: string; sport?: string; city?: string }) {
  const { q = "", sport = "", city = "" } = opts;
  return events
    .filter(
      (e) =>
        (!sport || sport === "All" || e.sport === sport) &&
        (!city || city === "All" || e.city === city) &&
        matches([e.name, e.sport, e.city, e.venue, e.description, e.format], q),
    )
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Monthly totals across the catalogue, for charts. */
export function monthlyTotals() {
  const pieces = MONTHS.map((_, i) => products.reduce((s, p) => s + p.monthlyUnits[i], 0));
  const revenue = MONTHS.map((_, i) => products.reduce((s, p) => s + p.monthlyUnits[i] * p.price, 0));
  return { pieces, revenue };
}

export function unitsByCategory() {
  return CATEGORIES.map((c) => ({ category: c, units: products.filter((p) => p.category === c).reduce((s, p) => s + unitsSold(p), 0) })).sort(
    (a, b) => b.units - a.units,
  );
}
