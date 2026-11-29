// Catalog data for products and events. Demo content: swap for a CMS or database later.

export type ProductCategory = "Footwear" | "Apparel" | "Accessories" | "Equipment";

export type Product = {
  slug: string;
  name: string;
  category: ProductCategory;
  sport: string;
  price: number;
  description: string;
  details: string[];
  colors: string[];
  image: string;
  imageAlt: string;
  /** Units sold per month, oldest first (Dec 2025 – Nov 2026). Demo data. */
  monthlyUnits: number[];
};

export type SportsEvent = {
  slug: string;
  name: string;
  sport: string;
  date: string; // ISO date
  time: string;
  city: string;
  venue: string;
  description: string;
  capacity: number;
  registered: number;
  price: number;
  image: string;
  imageAlt: string;
};

export const SITE = {
  name: "Sports Rep",
  tagline: "Performance, refined.",
  description:
    "Premium sportswear and curated sporting events. Discover crafted performance gear, reserve your place at signature events and share your feedback.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
};

export const MONTHS = ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];

export const CATEGORIES: ProductCategory[] = ["Footwear", "Apparel", "Accessories", "Equipment"];

export const products: Product[] = [
  {
    slug: "aurelia-runner",
    name: "Aurelia Runner",
    category: "Footwear",
    sport: "Running",
    price: 240,
    description:
      "A featherweight road shoe with a responsive carbon-infused plate and a knit upper that moulds to the foot over the first kilometre.",
    details: ["Carbon-infused propulsion plate", "Engineered knit upper", "8 mm heel-to-toe drop", "Weight: 215 g (UK 8)"],
    colors: ["Amethyst", "Onyx", "Ivory"],
    image: "/images/products/aurelia-runner.svg",
    imageAlt: "Aurelia Runner shoe in amethyst, side profile",
    monthlyUnits: [120, 98, 110, 135, 160, 172, 180, 176, 165, 150, 142, 190],
  },
  {
    slug: "velour-court-sneaker",
    name: "Velour Court Sneaker",
    category: "Footwear",
    sport: "Tennis",
    price: 195,
    description:
      "Clean court lines in full-grain leather with a gum outsole tuned for clay and hard courts alike.",
    details: ["Full-grain Italian leather", "Herringbone gum outsole", "Cushioned ortholite insole"],
    colors: ["Chalk", "Plum"],
    image: "/images/products/velour-court-sneaker.svg",
    imageAlt: "Velour Court Sneaker in chalk leather",
    monthlyUnits: [60, 55, 58, 70, 88, 104, 118, 112, 96, 80, 72, 85],
  },
  {
    slug: "summit-trail-boot",
    name: "Summit Trail Boot",
    category: "Footwear",
    sport: "Trail",
    price: 280,
    description:
      "A mid-height trail boot with a waterproof membrane and a lugged sole that grips wet rock with confidence.",
    details: ["Waterproof breathable membrane", "5 mm multidirectional lugs", "Protective toe cap"],
    colors: ["Slate", "Moss"],
    image: "/images/products/summit-trail-boot.svg",
    imageAlt: "Summit Trail Boot with lugged sole",
    monthlyUnits: [70, 64, 72, 80, 95, 102, 98, 94, 105, 118, 126, 110],
  },
  {
    slug: "regalia-track-jacket",
    name: "Regalia Track Jacket",
    category: "Apparel",
    sport: "Training",
    price: 320,
    description:
      "A tailored track jacket in double-faced technical jersey, finished with tonal piping and a two-way zip.",
    details: ["Double-faced technical jersey", "Two-way YKK zip", "Bonded hem and cuffs"],
    colors: ["Violet", "Midnight"],
    image: "/images/products/regalia-track-jacket.svg",
    imageAlt: "Regalia Track Jacket in violet with tonal piping",
    monthlyUnits: [140, 150, 130, 110, 90, 70, 60, 64, 88, 120, 150, 175],
  },
  {
    slug: "silk-touch-training-tee",
    name: "Silk-Touch Training Tee",
    category: "Apparel",
    sport: "Training",
    price: 85,
    description:
      "A lightweight tee spun from a silk-cotton blend that wicks fast and drapes beautifully after the session.",
    details: ["Silk-cotton performance blend", "Flatlock seams", "Anti-odour finish"],
    colors: ["Lilac", "White", "Black"],
    image: "/images/products/silk-touch-training-tee.svg",
    imageAlt: "Silk-Touch Training Tee in lilac",
    monthlyUnits: [210, 190, 205, 230, 260, 290, 320, 315, 280, 240, 220, 250],
  },
  {
    slug: "contour-performance-legging",
    name: "Contour Performance Legging",
    category: "Apparel",
    sport: "Yoga",
    price: 140,
    description:
      "A sculpting high-rise legging with four-way stretch and a hidden waistband pocket for keys or cards.",
    details: ["Four-way stretch compressive knit", "High-rise sculpting waistband", "Hidden pocket"],
    colors: ["Aubergine", "Graphite"],
    image: "/images/products/contour-performance-legging.svg",
    imageAlt: "Contour Performance Legging in aubergine",
    monthlyUnits: [180, 175, 185, 190, 200, 210, 205, 198, 190, 188, 195, 220],
  },
  {
    slug: "monarch-duffel",
    name: "Monarch Duffel",
    category: "Accessories",
    sport: "Travel",
    price: 360,
    description:
      "A structured weekender in water-resistant canvas and leather trim, with a ventilated shoe compartment.",
    details: ["Water-resistant waxed canvas", "Vegetable-tanned leather trim", "Ventilated shoe compartment", "42 L capacity"],
    colors: ["Plum", "Sand"],
    image: "/images/products/monarch-duffel.svg",
    imageAlt: "Monarch Duffel bag in plum canvas with leather handles",
    monthlyUnits: [45, 40, 38, 42, 50, 62, 70, 72, 58, 50, 48, 66],
  },
  {
    slug: "laurel-sport-cap",
    name: "Laurel Sport Cap",
    category: "Accessories",
    sport: "Running",
    price: 55,
    description:
      "A six-panel cap in recycled ripstop with a perforated crown and a soft, packable brim.",
    details: ["Recycled ripstop nylon", "Laser-perforated crown", "Packable brim"],
    colors: ["Violet", "White"],
    image: "/images/products/laurel-sport-cap.svg",
    imageAlt: "Laurel Sport Cap in violet",
    monthlyUnits: [90, 80, 85, 110, 140, 170, 190, 185, 150, 110, 95, 100],
  },
  {
    slug: "chrono-sport-watch",
    name: "Chrono Sport Watch",
    category: "Accessories",
    sport: "Multisport",
    price: 450,
    description:
      "A sapphire-glass multisport watch with dual-band GPS, heart-rate tracking and a 14-day battery.",
    details: ["Sapphire crystal lens", "Dual-band GPS", "14-day battery life", "Water resistant to 100 m"],
    colors: ["Titanium", "Amethyst"],
    image: "/images/products/chrono-sport-watch.svg",
    imageAlt: "Chrono Sport Watch with amethyst strap",
    monthlyUnits: [55, 30, 34, 40, 44, 48, 50, 52, 54, 60, 75, 120],
  },
  {
    slug: "crystal-hydration-bottle",
    name: "Crystal Hydration Bottle",
    category: "Equipment",
    sport: "Multisport",
    price: 48,
    description:
      "A double-walled stainless bottle that keeps water cold for 24 hours, with a leak-proof sip lid.",
    details: ["Double-walled stainless steel", "Cold for 24 hours", "750 ml capacity"],
    colors: ["Lavender", "Pearl"],
    image: "/images/products/crystal-hydration-bottle.svg",
    imageAlt: "Crystal Hydration Bottle in lavender",
    monthlyUnits: [160, 150, 155, 170, 190, 220, 250, 248, 210, 180, 165, 175],
  },
  {
    slug: "elite-carbon-racket",
    name: "Elite Carbon Racket",
    category: "Equipment",
    sport: "Tennis",
    price: 290,
    description:
      "A 300 g carbon-graphite frame balanced for control at the net and power from the baseline.",
    details: ["Carbon-graphite frame", "16×19 string pattern", "300 g unstrung"],
    colors: ["Violet/Black"],
    image: "/images/products/elite-carbon-racket.svg",
    imageAlt: "Elite Carbon Racket with violet frame",
    monthlyUnits: [35, 30, 32, 40, 55, 66, 72, 70, 58, 44, 38, 42],
  },
  {
    slug: "match-pro-football",
    name: "Match Pro Football",
    category: "Equipment",
    sport: "Football",
    price: 150,
    description:
      "A thermally bonded match ball with a textured skin for true flight and a precise first touch.",
    details: ["Thermally bonded panels", "Micro-textured skin", "FIFA Quality Pro standard"],
    colors: ["White/Violet"],
    image: "/images/products/match-pro-football.svg",
    imageAlt: "Match Pro Football in white with violet panels",
    monthlyUnits: [75, 70, 80, 95, 100, 92, 85, 90, 110, 120, 115, 105],
  },
];

export const events: SportsEvent[] = [
  {
    slug: "riviera-half-marathon",
    name: "Riviera Half Marathon",
    sport: "Running",
    date: "2027-03-14",
    time: "08:00",
    city: "Nice",
    venue: "Promenade des Anglais",
    description:
      "A flat, fast 21.1 km along the seafront with pace groups, a recovery lounge and a finisher's brunch.",
    capacity: 4000,
    registered: 3420,
    price: 95,
    image: "/images/events/riviera-half-marathon.svg",
    imageAlt: "Runners on a seafront road at sunrise",
    },
  {
    slug: "alpine-trail-classic",
    name: "Alpine Trail Classic",
    sport: "Trail",
    date: "2027-06-19",
    time: "06:30",
    city: "Chamonix",
    venue: "Place du Triangle de l'Amitié",
    description:
      "A 32 km mountain loop with 1,900 m of climbing, alpine refuges as aid stations and views of Mont Blanc.",
    capacity: 1200,
    registered: 860,
    price: 140,
    image: "/images/events/alpine-trail-classic.svg",
    imageAlt: "Mountain ridgeline above a trail",
  },
  {
    slug: "grand-slam-pro-am",
    name: "Grand Slam Pro-Am",
    sport: "Tennis",
    date: "2027-05-08",
    time: "10:00",
    city: "London",
    venue: "Queen's Park Courts",
    description:
      "Partner with touring professionals for a day of doubles, coaching clinics and an evening garden reception.",
    capacity: 128,
    registered: 121,
    price: 450,
    image: "/images/events/grand-slam-pro-am.svg",
    imageAlt: "Tennis court seen from above",
  },
  {
    slug: "open-water-crossing",
    name: "Open Water Crossing",
    sport: "Swimming",
    date: "2027-07-24",
    time: "07:15",
    city: "Lake Como",
    venue: "Bellagio Lido",
    description:
      "A guided 3 km crossing of Lake Como with kayak support, wetsuit fitting and a lakeside lunch.",
    capacity: 300,
    registered: 188,
    price: 120,
    image: "/images/events/open-water-crossing.svg",
    imageAlt: "Calm lake waves at dawn",
  },
  {
    slug: "city-cycle-gran-fondo",
    name: "City Cycle Gran Fondo",
    sport: "Cycling",
    date: "2027-09-12",
    time: "07:00",
    city: "Girona",
    venue: "Plaça de la Independència",
    description:
      "A 120 km ride through Catalan hill country with a timed climb, café stops and mechanical support.",
    capacity: 1500,
    registered: 940,
    price: 110,
    image: "/images/events/city-cycle-gran-fondo.svg",
    imageAlt: "Winding road through rolling hills",
  },
  {
    slug: "charity-football-gala",
    name: "Charity Football Gala",
    sport: "Football",
    date: "2027-04-17",
    time: "15:00",
    city: "Milan",
    venue: "Arena Civica",
    description:
      "Legends versus supporters in a seven-a-side tournament, followed by a gala dinner raising funds for youth clubs.",
    capacity: 600,
    registered: 512,
    price: 75,
    image: "/images/events/charity-football-gala.svg",
    imageAlt: "Football pitch with centre circle",
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const getEvent = (slug: string) => events.find((e) => e.slug === slug);

const norm = (s: string) => s.toLocaleLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

function matches(haystack: string[], query: string) {
  const terms = norm(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const text = norm(haystack.join(" "));
  return terms.every((t) => text.includes(t));
}

export type ProductSort = "featured" | "price-asc" | "price-desc" | "name";

export function filterProducts(opts: { q?: string; category?: string; sort?: string }) {
  const { q = "", category = "", sort = "featured" } = opts;
  let list = products.filter(
    (p) =>
      (!category || p.category === category) &&
      matches([p.name, p.category, p.sport, p.description, ...p.colors], q),
  );
  if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
  if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
  if (sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  return list;
}

export function filterEvents(opts: { q?: string; sport?: string }) {
  const { q = "", sport = "" } = opts;
  return events
    .filter((e) => (!sport || e.sport === sport) && matches([e.name, e.sport, e.city, e.venue, e.description], q))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export const EVENT_SPORTS = Array.from(new Set(events.map((e) => e.sport))).sort();

export function formatPrice(value: number) {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(value);
}

export function formatDate(iso: string, style: "long" | "short" = "long") {
  return new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", {
    weekday: style === "long" ? "long" : undefined,
    day: "numeric",
    month: style === "long" ? "long" : "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
