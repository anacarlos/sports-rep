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
  /** The day's timetable, when it differs from the usual one for the sport. The first line with "start" in it is the start time. */
  schedule?: [string, string][];
  /** What entry includes, when it differs from INCLUDED. */
  included?: string[];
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
    monthlyUnits: units("Run", 0.36),
  },
  {
    slug: "contour-tight", name: "Contour Tight", category: "Train", price: 88, colours: ["Ink", "Umber", "Sage"], tone: 1,
    description: "Compressive where it helps and soft everywhere else. A high, wide waistband that doesn’t roll, with a zip pocket sized for a phone and a key.",
    features: ["Brushed recycled polyamide", "Four-way stretch, squat-proof", "Back zip pocket"],
    monthlyUnits: units("Train", 0.8),
  },
  {
    slug: "baseline-court-polo", name: "Baseline Court Polo", category: "Court", price: 74, colours: ["Mist", "Cream", "Ink"], tone: 2,
    description: "A modern court polo in airy piqué with a soft, unstructured collar. Cut for reach and serve without riding up.",
    features: ["Organic cotton and Tencel piqué", "Vented side seams", "Mother-of-pearl buttons"],
    monthlyUnits: units("Court", 0.52),
  },
  {
    slug: "ridge-trail-shell", name: "Ridge Trail Shell", category: "Run", price: 185, colours: ["Olive", "Stone", "Ink"], tone: 3,
    description: "A 210 g waterproof shell that packs into its own chest pocket. Fully taped, with a helmet-compatible hood and pit zips for long climbs.",
    features: ["3-layer recycled membrane, 20k/20k", "Packs into chest pocket", "Taped seams, adjustable hood"],
    monthlyUnits: units("Run", 0.25),
  },
  {
    slug: "tidal-swim-suit", name: "Tidal Swim Suit", category: "Swim", price: 92, colours: ["Ink", "Rose", "Sage"], tone: 0,
    description: "Chlorine-resistant and quick to dry, with a supportive racer back for open water and lane sessions alike.",
    features: ["Chlorine-resistant recycled fibre", "UPF 50+", "Fully lined front"],
    monthlyUnits: units("Swim", 0.72),
  },
  {
    slug: "cadence-cycling-jersey", name: "Cadence Cycling Jersey", category: "Cycle", price: 110, colours: ["Sand", "Umber", "Ink"], tone: 1,
    description: "A lightweight jersey with three deep rear pockets and a hidden zip pocket. Mesh side panels for hot climbs.",
    features: ["Recycled polyester, mesh panels", "Three rear pockets plus zip pocket", "Silicone hem gripper"],
    monthlyUnits: units("Cycle", 0.7),
  },
  {
    slug: "rest-day-crew", name: "Rest Day Crew", category: "Layers", price: 95, colours: ["Cream", "Stone", "Sage"], tone: 2,
    description: "A heavyweight loopback crew for the drive home and the day after. Garment dyed for a soft, lived-in hand.",
    features: ["Organic cotton loopback, 420 gsm", "Garment dyed", "Relaxed fit"],
    monthlyUnits: units("Layers", 0.54),
  },
  {
    slug: "ease-short-5", name: "Ease Short 5\"", category: "Run", price: 58, colours: ["Ink", "Olive", "Blush"], tone: 3,
    description: "A light, quiet running short with a soft brief liner and a rear pocket that holds a gel without bouncing.",
    features: ["Recycled ripstop, 82 g", "Built-in brief liner", "Rear zip pocket"],
    monthlyUnits: units("Run", 0.33),
  },
  {
    slug: "rally-pleated-skirt", name: "Rally Pleated Skirt", category: "Court", price: 78, colours: ["Mist", "Ink", "Blush"], tone: 0,
    description: "Sharp pleats that hold their shape, with built-in shorts and ball pockets on both legs.",
    features: ["Recycled polyester twill", "Built-in shorts, ball pockets", "Pleats set for life"],
    monthlyUnits: units("Court", 0.38),
  },
  {
    slug: "drift-packable-vest", name: "Drift Packable Vest", category: "Layers", price: 120, colours: ["Sand", "Ink", "Olive"], tone: 1,
    description: "A warm, packable vest with recycled synthetic fill that keeps insulating when damp.",
    features: ["Recycled synthetic insulation", "Packs into hand pocket", "Water-repellent finish"],
    monthlyUnits: units("Layers", 0.32),
  },
  {
    slug: "breeze-running-singlet", name: "Breeze Running Singlet", category: "Run", price: 46, colours: ["Sage", "Mist", "Ink"], tone: 0,
    description: "A barely-there running top for hot days and fast sessions. Open mesh across the shoulders lets heat out, and the wide armholes don’t rub.",
    features: ["Recycled polyester mesh, 74 g", "Bonded hems, no side seams", "Reflective dot at the back"],
    monthlyUnits: units("Run", 0.06),
  },
  {
    slug: "tempo-training-tee", name: "Tempo Training Tee", category: "Train", price: 42, colours: ["Mist", "Stone", "Ink"], tone: 2,
    description: "An everyday training tee that dries fast and keeps its shape. Long enough to stay tucked in when you reach overhead.",
    features: ["Recycled polyester and Tencel jersey", "Quick-drying, machine washable", "Flatlock seams"],
    monthlyUnits: units("Train", 0.11),
  },
  {
    slug: "hold-sports-bra", name: "Hold Sports Bra", category: "Train", price: 48, colours: ["Rose", "Ink", "Sage"], tone: 3,
    description: "Medium support with a racer back and a wide band that doesn’t dig in. Soft enough for all day, steady enough for circuits.",
    features: ["Recycled polyamide, brushed inside", "Medium support, racer back", "Removable cups"],
    monthlyUnits: units("Train", 0.09),
  },
  {
    slug: "volley-court-short", name: "Volley Court Short 7\"", category: "Court", price: 62, colours: ["Ink", "Mist", "Stone"], tone: 1,
    description: "A light, stretchy court short with deep pockets that hold two balls each and let go of them easily.",
    features: ["Recycled stretch woven", "Deep ball pockets on both sides", "7\" inseam, drawcord waist"],
    monthlyUnits: units("Court", 0.10),
  },
  {
    slug: "current-swim-short", name: "Current Swim Short", category: "Swim", price: 54, colours: ["Ink", "Olive", "Rose"], tone: 2,
    description: "A quick-drying swim short that’s cut close enough to swim in. The mesh liner is soft, and the back pocket drains.",
    features: ["Recycled nylon, quick-drying", "Soft mesh liner", "Draining back pocket"],
    monthlyUnits: units("Swim", 0.18),
  },
  {
    slug: "harbour-wetsuit", name: "Harbour Wetsuit", category: "Swim", price: 195, colours: ["Ink", "Stone"], tone: 3,
    description: "A full-length wetsuit made for swimming. Thinner at the shoulders so you can reach, thicker through the body for warmth and lift.",
    features: ["Limestone neoprene, 3 mm body, 1.5 mm arms", "Smooth outer skin", "Long back zip you can reach yourself"],
    monthlyUnits: units("Swim", 0.10),
  },
  {
    slug: "long-mile-bib-short", name: "Long Mile Bib Short", category: "Cycle", price: 125, colours: ["Ink", "Olive", "Umber"], tone: 0,
    description: "Padded bib shorts for long days in the saddle, with wide, soft straps and leg grippers that stay put without pinching.",
    features: ["Recycled compressive knit", "Multi-density pad for rides over three hours", "Mesh straps, flat leg grippers"],
    monthlyUnits: units("Cycle", 0.18),
  },
  {
    slug: "gust-wind-jacket", name: "Gust Wind Jacket", category: "Cycle", price: 98, colours: ["Sand", "Olive", "Ink"], tone: 1,
    description: "A light hooded jacket that takes the bite out of a windy ride. It breathes on the climbs and shrugs off a passing shower.",
    features: ["Recycled ripstop, 135 g", "Water-repellent finish, not waterproof", "Vented back, reflective trim"],
    monthlyUnits: units("Cycle", 0.12),
  },
  {
    slug: "homeward-jogger", name: "Homeward Jogger", category: "Layers", price: 78, colours: ["Stone", "Ink", "Olive"], tone: 2,
    description: "Soft joggers with a tapered leg and a proper drawcord. For warming up, winding down and the train in between.",
    features: ["Organic cotton loopback, 320 gsm", "Two side pockets, one back pocket", "Tapered leg, ribbed cuffs"],
    monthlyUnits: units("Layers", 0.06),
  },
  {
    slug: "sunday-zip-hoodie", name: "Sunday Zip Hoodie", category: "Layers", price: 105, colours: ["Cream", "Stone", "Ink"], tone: 3,
    description: "A full-zip hoodie you can pull on over anything. Midweight, so it layers under a shell without bulk.",
    features: ["Organic cotton fleece, 340 gsm", "Two-way zip, lined hood", "Regular fit"],
    monthlyUnits: units("Layers", 0.08),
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
  {
    slug: "first-fifty-ride", name: "First Fifty Ride", sport: "Cycling", city: "Bath", venue: "Royal Victoria Park", date: "2027-05-16",
    capacity: 250, sold: 96, unit: "riders", price: 28, per: "per rider", format: "50 km, gentle", tone: 1,
    description: "A friendly first long ride. Quiet lanes, no hills worth worrying about, a ride leader for every group and a cake stop at halfway.",
    schedule: [["08:30", "Sign-on and bike check"], ["09:15", "Start, in small groups"], ["11:00", "Cake stop at 25 km"], ["13:30", "Finish and lunch"]],
    included: ["A ride leader for every group", "Bike check before you start", "Cake stop at halfway", "Photos from the day"],
  },
  {
    slug: "autumn-leaves-10k", name: "Autumn Leaves 10K", sport: "Running", city: "York", venue: "Knavesmire", date: "2027-10-10",
    capacity: 1200, sold: 318, unit: "places", price: 32, per: "per runner", format: "10 km, road and park paths", tone: 0,
    description: "One flat lap under the trees and along the river, with pacers from 40 to 75 minutes and hot apple juice at the finish.",
    schedule: [["08:00", "Race village opens"], ["09:15", "Warm-up with our coaches"], ["09:45", "Start, waves every three minutes"], ["11:45", "Finish line closes"]],
  },
  {
    slug: "indoor-doubles-day", name: "Indoor Doubles Day", sport: "Tennis", city: "Birmingham", venue: "Canal Street Tennis Centre", date: "2027-10-30",
    capacity: 48, sold: 14, unit: "players", price: 65, per: "per player", format: "Doubles, indoor hard court", tone: 2,
    description: "A day of social doubles that the weather can’t spoil. Come alone or with a partner, and play everyone at your level.",
    schedule: [["09:30", "Arrival and coffee"], ["10:15", "Start of group matches"], ["13:00", "Lunch"], ["15:30", "Finals"]],
    included: ["At least five matches", "New balls and lunch", "Partner matching if you come alone", "Photos from the day"],
  },
  {
    slug: "fell-by-night", name: "Fell by Night", sport: "Trail", city: "Keswick", venue: "Lake District", date: "2027-11-20",
    capacity: 300, sold: 87, unit: "places", price: 38, per: "per runner", format: "12 km, 450 m ascent, in the dark", tone: 3,
    description: "A head-torch run on waymarked fell paths, with reflective markers, marshals at every junction and soup by the fire afterwards.",
    schedule: [["15:30", "Registration and kit check"], ["17:00", "Course briefing"], ["17:30", "Start"], ["20:30", "Final cut-off"]],
  },
  {
    slug: "winter-lights-five-a-side", name: "Winter Lights Five-a-side", sport: "Football", city: "Manchester", venue: "Ancoats Pitches", date: "2027-12-04",
    capacity: 24, sold: 6, unit: "teams", price: 95, per: "per team", format: "Five-a-side, charity, evening", tone: 1,
    description: "An evening of short, fast games under the floodlights, raising money for local food banks. Mince pies for everyone, winners or not.",
    schedule: [["15:00", "Team check-in"], ["15:45", "Start of group stage"], ["18:30", "Knockout rounds"], ["20:00", "Final and presentation"]],
    included: ["At least four games", "Referees and match balls", "Mince pies and hot drinks", "Photos from the day"],
  },
  {
    slug: "new-year-cold-dip", name: "New Year Cold Dip", sport: "Swim", city: "Brighton", venue: "Hove Lawns", date: "2028-01-01",
    capacity: 200, sold: 41, unit: "swimmers", price: 18, per: "per swimmer", format: "A short dip, not a race", tone: 0,
    description: "Start the year in the sea. A guided dip of a few minutes, with lifeguards, warm changing tents and porridge on the beach.",
    schedule: [["10:00", "Registration"], ["10:40", "Safety talk and warm-up"], ["11:00", "Start, in groups of twenty"], ["12:00", "Porridge on the beach"]],
    included: ["Lifeguards in the water", "Warm changing tents", "Porridge and a hot drink", "Photos from the day"],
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

export const scheduleFor = (e: SportsEvent) => e.schedule ?? SCHEDULES[e.sport];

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
  "breeze-running-singlet": { id: "1679216129923-ad1bedf399e5", alt: "Man in a green running singlet and black shorts on a dirt path", author: "Ulf Meyer", username: "travelling_mo" },
  "tempo-training-tee": { id: "1667890786327-d28da55b0e57", alt: "Man in a plain pale training T-shirt in a gym", author: "Mediamodifier", username: "mediamodifier" },
  "hold-sports-bra": { id: "1606902965551-dce093cda6e7", alt: "Woman in a mauve sports bra and matching leggings by a studio window", author: "Julia Rekamie", username: "juliarekamie" },
  "volley-court-short": { id: "1615839296252-f78a936d8644", alt: "Tennis player in dark shorts and a T-shirt, seen from behind on a green court", author: "Marianna Smiley", username: "smiley_shotz" },
  "current-swim-short": { id: "1789222523741-795940c8e07e", alt: "Man in blue swim shorts standing in shallow sea", author: "Ramy Mamdouh", username: "romba100" },
  "harbour-wetsuit": { id: "1684010863242-833c11047523", alt: "Person in a black wetsuit walking down steps into the sea", author: "Patrick Nguyen", username: "pokiepatt" },
  "long-mile-bib-short": { id: "1635702961555-8c700d0c79f0", alt: "Cyclist in black bib shorts, seen from behind on a country lane", author: "Rille Camera Strap", username: "ride_rille" },
  "gust-wind-jacket": { id: "1700727448628-2a87e9ce21b5", alt: "Cyclist in a sand-coloured jacket and helmet on a woodland trail", author: "TruckRun", username: "truckrun_ebike_systems" },
  "homeward-jogger": { id: "1789110854262-ec66f0648ec7", alt: "Close view of someone wearing grey joggers and white trainers", author: "engin akyurt", username: "enginakyurt" },
  "sunday-zip-hoodie": { id: "1611008950900-94df796ef221", alt: "Man in a pale zip-up hoodie standing in long grass", author: "nasro azaizia", username: "nasro18dz" },
  "autumn-leaves-10k": { id: "1774791581465-a55d8fe6b2db", alt: "Runners on a tree-lined park path in autumn", author: "Olek Buzunov", username: "olek_bznv_photo" },
  "fell-by-night": { id: "1516825295207-81549bdd014c", alt: "Person on a rocky peak at night with a head torch beam lighting the mist", author: "Isaac Davis", username: "isaacdavis" },
  "indoor-doubles-day": { id: "1789457523835-11dd7c9e2dc7", alt: "Tennis player hitting a forehand on a blue indoor court", author: "Declan Sun", username: "declansun" },
  "new-year-cold-dip": { id: "1667530996246-08d645e469c7", alt: "Swimmer in a bright yellow hat in calm, cold water", author: "Gabriel Dalton", username: "photoswithgabe" },
  "first-fifty-ride": { id: "1759252305233-0976d2980920", alt: "Two cyclists riding side by side along a quiet country lane", author: "Jonathan Borba", username: "jonathanborba" },
  "winter-lights-five-a-side": { id: "1431324155629-1a6deb1dec8d", alt: "Footballers playing on a pitch under a single floodlight at night", author: "Abigail Keenan", username: "akeenster" },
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
