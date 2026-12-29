// Practical content that helps people choose and prepare: kit pairings, fit, care,
// getting there, FAQs and training outlines. Demo content, like the catalogue.
import { events, getEvent, getProduct, scheduleFor, type Product, type Sport, type SportsEvent } from "./catalog";

/* ---------------------------------------------------------------- kit pairings */

/** Pieces suggested for each event, in order of usefulness on the day. */
const EVENT_KIT: Record<string, string[]> = {
  "coastal-half-marathon": ["stride-long-sleeve", "ease-short-5", "drift-packable-vest"],
  "ridgeline-trail-30k": ["ridge-trail-shell", "contour-tight", "stride-long-sleeve"],
  "grass-court-pro-am": ["baseline-court-polo", "rally-pleated-skirt", "rest-day-crew"],
  "dawn-open-water-mile": ["tidal-swim-suit", "harbour-wetsuit", "drift-packable-vest", "rest-day-crew"],
  "hill-and-coast-sportive": ["cadence-cycling-jersey", "long-mile-bib-short", "drift-packable-vest", "rest-day-crew"],
  "goals-for-good-five-a-side": ["ease-short-5", "contour-tight", "rest-day-crew"],
  "first-fifty-ride": ["cadence-cycling-jersey", "long-mile-bib-short", "gust-wind-jacket"],
  "autumn-leaves-10k": ["stride-long-sleeve", "ease-short-5", "sunday-zip-hoodie"],
  "indoor-doubles-day": ["baseline-court-polo", "volley-court-short", "rally-pleated-skirt"],
  "fell-by-night": ["ridge-trail-shell", "contour-tight", "stride-long-sleeve"],
  "winter-lights-five-a-side": ["tempo-training-tee", "contour-tight", "sunday-zip-hoodie"],
  "new-year-cold-dip": ["tidal-swim-suit", "current-swim-short", "rest-day-crew", "homeward-jogger"],
};

export const kitFor = (eventSlug: string) =>
  (EVENT_KIT[eventSlug] ?? []).map(getProduct).filter((p): p is Product => !!p);

/** Events a piece is suggested for, soonest first. */
export const eventsFor = (productSlug: string) =>
  events.filter((e) => EVENT_KIT[e.slug]?.includes(productSlug)).sort((a, b) => a.date.localeCompare(b.date));

/* ---------------------------------------------------------------- sizing and care */

type Chart = { label: string; note: string; columns: string[]; rows: Record<string, string[]> };

const CHARTS = {
  top: {
    label: "Tops and layers", note: "Measure around the fullest part of your chest, under the arms.",
    columns: ["Chest (cm)"],
    rows: { XS: ["82–87"], S: ["88–93"], M: ["94–99"], L: ["100–106"], XL: ["107–113"] },
  },
  bottom: {
    label: "Shorts, tights and skirts", note: "Measure your natural waist and the fullest part of your hips.",
    columns: ["Waist (cm)", "Hip (cm)"],
    rows: { XS: ["64–69", "88–93"], S: ["70–75", "94–99"], M: ["76–81", "100–105"], L: ["82–88", "106–112"], XL: ["89–95", "113–119"] },
  },
  swim: {
    label: "Swimwear", note: "Measure bust and hips. Between sizes, choose the smaller one: the fabric relaxes in water.",
    columns: ["Bust (cm)", "Hip (cm)"],
    rows: { XS: ["80–84", "86–90"], S: ["85–89", "91–95"], M: ["90–94", "96–100"], L: ["95–100", "101–106"], XL: ["101–106", "107–112"] },
  },
  bra: {
    label: "Sports bras", note: "Measure snugly under your bust, then around the fullest part.",
    columns: ["Underbust (cm)", "Bust (cm)"],
    rows: { XS: ["65–69", "80–84"], S: ["70–74", "85–89"], M: ["75–79", "90–94"], L: ["80–85", "95–100"], XL: ["86–91", "101–106"] },
  },
} satisfies Record<string, Chart>;

type PieceInfo = { chart: keyof typeof CHARTS; fit: string; care: string[] };

const PIECES: Record<string, PieceInfo> = {
  "stride-long-sleeve": { chart: "top", fit: "Regular fit, close but not tight.", care: ["Wash cold at 30°C, inside out", "Dry flat, no tumble dry", "No fabric softener (it clogs merino)"] },
  "contour-tight": { chart: "bottom", fit: "Compressive fit. Size up for a softer feel.", care: ["Wash cold at 30°C", "Line dry", "No fabric softener"] },
  "baseline-court-polo": { chart: "top", fit: "Regular fit, slightly long in the body.", care: ["Wash at 30°C", "Low tumble dry", "Cool iron if needed"] },
  "ridge-trail-shell": { chart: "top", fit: "Athletic fit with room for a mid-layer.", care: ["Wash at 30°C with a technical wash", "Tumble dry low to refresh the water repellency", "No fabric softener or bleach"] },
  "tidal-swim-suit": { chart: "swim", fit: "Snug fit, made to stay put in open water.", care: ["Rinse in cold water after every swim", "Hand wash, dry in the shade", "Don't wring it out"] },
  "cadence-cycling-jersey": { chart: "top", fit: "Race fit, close to the body.", care: ["Wash at 30°C, zip closed", "Line dry", "No fabric softener"] },
  "rest-day-crew": { chart: "top", fit: "Relaxed fit, roomy through the body.", care: ["Wash at 30°C", "Dry flat to keep its shape", "Garment dyed: wash with similar colours"] },
  "ease-short-5": { chart: "bottom", fit: "Regular fit, 5\" inseam on a size M.", care: ["Wash cold at 30°C", "Line dry", "No fabric softener"] },
  "rally-pleated-skirt": { chart: "bottom", fit: "Regular fit at the waist, with built-in shorts.", care: ["Wash at 30°C", "Line dry: the pleats reset themselves", "Don't iron the pleats"] },
  "drift-packable-vest": { chart: "top", fit: "Regular fit, sized to layer over a long sleeve.", care: ["Wash at 30°C on a gentle cycle", "Tumble dry low with a clean tennis ball", "Store it unpacked"] },
  "breeze-running-singlet": { chart: "top", fit: "Regular fit, loose enough to let air through.", care: ["Wash cold at 30°C", "Line dry", "No fabric softener"] },
  "tempo-training-tee": { chart: "top", fit: "Regular fit, slightly long in the body.", care: ["Wash at 30°C", "Line dry or tumble dry low", "No fabric softener"] },
  "hold-sports-bra": { chart: "bra", fit: "Close fit. The band should feel firm, not tight.", care: ["Wash cold at 30°C in a laundry bag", "Line dry", "Take the cups out before washing"] },
  "volley-court-short": { chart: "bottom", fit: "Regular fit, 7\" inseam on a size M.", care: ["Wash at 30°C", "Line dry", "No fabric softener"] },
  "current-swim-short": { chart: "bottom", fit: "Regular fit, cut close enough to swim in.", care: ["Rinse in cold water after every swim", "Wash at 30°C", "Line dry in the shade"] },
  "harbour-wetsuit": { chart: "swim", fit: "Very close fit. It should feel tight on land and loosen in the water.", care: ["Rinse inside and out with cold fresh water", "Dry it inside out, in the shade", "Never machine wash or iron it"] },
  "long-mile-bib-short": { chart: "bottom", fit: "Compressive fit, made for leaning forward on the bike.", care: ["Wash at 30°C after every ride, inside out", "Line dry", "No fabric softener (it spoils the pad)"] },
  "gust-wind-jacket": { chart: "top", fit: "Regular fit, with room for a jersey underneath.", care: ["Wash at 30°C, zip closed", "Line dry", "No fabric softener"] },
  "homeward-jogger": { chart: "bottom", fit: "Relaxed through the hip, tapered from the knee.", care: ["Wash at 30°C, inside out", "Dry flat to keep their shape", "Wash with similar colours"] },
  "sunday-zip-hoodie": { chart: "top", fit: "Regular fit, sized to go over a tee or long sleeve.", care: ["Wash at 30°C, zip closed", "Dry flat", "Cool iron if needed, not over the zip"] },
};

export function pieceInfo(slug: string) {
  const info = PIECES[slug];
  return info ? { ...info, chart: CHARTS[info.chart] as Chart } : undefined;
}

/* ---------------------------------------------------------------- fit feedback */

export const FITS = ["small", "true", "large"] as const;
export type Fit = (typeof FITS)[number];
export const FIT_LABEL: Record<Fit, string> = { small: "Runs small", true: "True to size", large: "Runs large" };

/* ---------------------------------------------------------------- event info */

type EventInfo = { gettingThere: [string, string][]; faqs: [string, string][] };

const INFO: Record<string, EventInfo> = {
  "coastal-half-marathon": {
    gettingThere: [
      ["Start", "Madeira Drive, by the Volk's Railway. The race village is on the beach side."],
      ["Train", "Brighton station is a 20-minute walk downhill. Extra early trains run on race morning."],
      ["Parking", "Roads close from 06:00. Use the park and ride at Withdean Stadium, with buses every 10 minutes."],
    ],
    faqs: [
      ["Is there a cut-off?", "Yes, 3 hours 30 minutes. A sweep bus follows the last runner."],
      ["How old do I need to be?", "17 or over on race day."],
      ["Can I wear headphones?", "Bone-conduction headphones only, so you can still hear marshals."],
    ],
  },
  "ridgeline-trail-30k": {
    gettingThere: [
      ["Start", "Keswick Market Square. Registration is in the Moot Hall."],
      ["Train", "The nearest station is Penrith, then the X4 or X5 bus to Keswick (about 40 minutes)."],
      ["Parking", "Long-stay car parks at Lakeside and Central. Car sharing is encouraged."],
    ],
    faqs: [
      ["What kit is mandatory?", "A waterproof jacket with taped seams, a warm layer, a hat, gloves, a whistle, a foil blanket and 500 ml of water."],
      ["Is there a cut-off?", "Checkpoint 2 closes at 12:00 and the finish at 15:00."],
      ["How old do I need to be?", "18 or over on race day."],
    ],
  },
  "grass-court-pro-am": {
    gettingThere: [
      ["Venue", "Riverside Lawn Club, on the Thames path. Check in at the clubhouse."],
      ["Tube", "Putney Bridge (District line), then a 12-minute walk along the river."],
      ["Parking", "There is no parking at the club. Bike racks are by the gate."],
    ],
    faqs: [
      ["What should I wear?", "Mostly white clothing and grass-court or flat-soled shoes. No pimpled soles."],
      ["What standard do I need?", "Comfortable rallying and serving. Pairs are balanced on the day."],
      ["Is lunch included?", "Yes, with vegetarian and vegan options. Tell us about allergies when you enter."],
    ],
  },
  "dawn-open-water-mile": {
    gettingThere: [
      ["Start", "Harbourside Dock, by the M Shed. Changing tents are on the quayside."],
      ["Train", "Bristol Temple Meads is a 15-minute walk, though early trains are limited."],
      ["Parking", "Wapping Wharf car park opens at 05:00."],
    ],
    faqs: [
      ["Do I need a wetsuit?", "Recommended below 16°C and required below 14°C. We post the water temperature the day before."],
      ["How cold is the water?", "Usually 15 to 18°C in June."],
      ["Can beginners enter?", "Yes, if you can swim 1.6 km in a pool without stopping. Kayakers are spaced along the course."],
    ],
  },
  "hill-and-coast-sportive": {
    gettingThere: [
      ["Start", "Royal Crescent. Sign-on is at the lawn end."],
      ["Train", "Bath Spa station is a 15-minute ride to the start."],
      ["Parking", "Lansdown park and ride, then ride the 4 km into town."],
    ],
    faqs: [
      ["Is a helmet required?", "Yes, at all times on the course."],
      ["Is the route marked?", "Yes, with arrow signs, plus a GPX file sent a week before."],
      ["What if I have a mechanical?", "Mechanics are at both feed stations, and a support van follows the route."],
    ],
  },
  "goals-for-good-five-a-side": {
    gettingThere: [
      ["Venue", "Ancoats Pitches, behind the Cutting Room Square."],
      ["Tram and train", "Manchester Piccadilly or the New Islington tram stop, both about 10 minutes on foot."],
      ["Parking", "There is limited parking at Ancoats. The Great Ancoats Street car park is the closest."],
    ],
    faqs: [
      ["How big is a squad?", "Up to 8 players, with 5 on the pitch and rolling subs."],
      ["What boots can I wear?", "Astro or flat trainers. No metal studs on the 3G pitches."],
      ["Where does the money go?", "Every entry fee goes to the day's partner charities, split equally."],
    ],
  },
  "first-fifty-ride": {
    gettingThere: [["Start", "Royal Victoria Park, by the bandstand."], ["Train", "Bath Spa station is about 25 minutes on foot, or a short ride."], ["Parking", "Charlotte Street car park is next to the park."]],
    faqs: [["Do I need a road bike?", "No. Any bike in good working order is fine, and we check them at sign-on."], ["How fast will we go?", "About 16 to 20 km an hour. Nobody gets left behind."], ["Is a helmet required?", "Yes, for the whole ride."]],
  },
  "autumn-leaves-10k": {
    gettingThere: [["Start", "Knavesmire, on the racecourse side."], ["Train", "York station is about 25 minutes on foot, along the river."], ["Parking", "Use a park and ride. Roads near the start close at 08:30."]],
    faqs: [["Is there a cut-off?", "Yes, 1 hour 45 minutes, so you can walk some of it."], ["How old do I need to be?", "15 or over on race day."], ["Is it good for a first 10K?", "Yes. It's flat, and the last pacer runs at 75 minutes."]],
  },
  "indoor-doubles-day": {
    gettingThere: [["Venue", "Canal Street Tennis Centre. Check in at reception."], ["Train", "Birmingham New Street, then about 15 minutes on foot."], ["Parking", "There are a few spaces at the centre. Please share cars if you can."]],
    faqs: [["Do I need a partner?", "No. Come alone and we'll match you with someone at your level."], ["What shoes should I wear?", "Clean tennis shoes with non-marking soles."], ["Do I have to wear white?", "No, wear what you like."]],
  },
  "fell-by-night": {
    gettingThere: [["Start", "Keswick Market Square. Registration is in the Moot Hall."], ["Train", "The nearest station is Penrith, then a bus to Keswick (about 40 minutes). Check the last bus back before you book."], ["Parking", "Long-stay car parks at Lakeside and Central."]],
    faqs: [["What kit is mandatory?", "A head torch with spare batteries, a waterproof jacket with taped seams, a warm layer, a hat, gloves, a whistle and a foil blanket."], ["Do I need to have run at night before?", "Not in a race, but practise with your head torch at least twice first."], ["How old do I need to be?", "18 or over on race day."]],
  },
  "winter-lights-five-a-side": {
    gettingThere: [["Venue", "Ancoats Pitches, behind the Cutting Room Square."], ["Tram and train", "Manchester Piccadilly or the New Islington tram stop, both about 10 minutes on foot."], ["Parking", "The Great Ancoats Street car park is the closest."]],
    faqs: [["How big is a squad?", "Up to 8 players, with 5 on the pitch and rolling subs."], ["What boots can I wear?", "Astro or flat trainers. No metal studs on the 3G pitches."], ["Where does the money go?", "Every entry fee goes to local food banks, split equally."]],
  },
  "new-year-cold-dip": {
    gettingThere: [["Start", "Hove Lawns, on the beach side."], ["Train", "Hove and Brighton stations are both within about 30 minutes on foot. Trains are limited on New Year's Day, so check yours first."], ["Parking", "There is paid parking along the seafront."]],
    faqs: [["How cold is the water?", "Usually about 8 to 10°C at the start of January."], ["How long will I be in?", "A few minutes at most. Our lifeguards tell you when to come out."], ["Who shouldn't take part?", "Cold water puts a strain on your heart. Ask your doctor first if you're pregnant or have a heart condition, high blood pressure or asthma. Don't take part if you've been drinking alcohol."], ["Do I need a wetsuit?", "It's your choice. Neoprene gloves and boots make it more comfortable."]],
  },
};

const COMMON_FAQS: [string, string][] = [
  ["Can I transfer my place?", "Yes, to another person up to 14 days before the event, at no cost."],
  ["What happens if it's cancelled?", "If we cancel, you get a full refund. If the weather forces a change, we email you the day before."],
];

export const eventInfo = (slug: string) => {
  const info = INFO[slug];
  return info ? { ...info, faqs: [...info.faqs, ...COMMON_FAQS] } : undefined;
};

/* ---------------------------------------------------------------- training outlines */

/** Phases counting down to the event. `from`/`to` are weeks before the event (inclusive). */
export type Phase = { from: number; to: number; title: string; text: string };

export const PREP: Record<Sport, Phase[]> = {
  Running: [
    { from: 12, to: 9, title: "Build your base", text: "Three or four easy runs a week. Grow your long run to 12 km." },
    { from: 8, to: 5, title: "Add some pace", text: "One tempo run a week at a comfortably hard effort. Long run up to 16 km." },
    { from: 4, to: 2, title: "Peak", text: "Your longest run, 18 km, three weeks out. Practise race-day breakfast and kit." },
    { from: 1, to: 0, title: "Taper", text: "Cut your mileage by half. Short, easy runs with a few strides." },
  ],
  Trail: [
    { from: 12, to: 9, title: "Time on feet", text: "Easy runs on mixed ground. Walk the steep climbs, as you will on the day." },
    { from: 8, to: 5, title: "Climb and descend", text: "Weekly hill sessions. Practise fast, relaxed descents." },
    { from: 4, to: 2, title: "Rehearse", text: "A 4-hour day out with your full kit and race food." },
    { from: 1, to: 0, title: "Taper", text: "Short, easy runs. Check your mandatory kit list." },
  ],
  Tennis: [
    { from: 8, to: 5, title: "Match play", text: "Two doubles sessions a week, focusing on returns and net play." },
    { from: 4, to: 2, title: "Get on grass", text: "Book a grass court if you can, as the ball stays low." },
    { from: 1, to: 0, title: "Freshen up", text: "Light hitting only. Restring your racket a week before." },
  ],
  Swim: [
    { from: 10, to: 7, title: "Build distance", text: "Three pool sessions a week. Work up to 2 km continuous." },
    { from: 6, to: 3, title: "Open water", text: "Get into open water weekly. Practise sighting every 6 to 8 strokes." },
    { from: 2, to: 0, title: "Settle in", text: "Short, cold-water dips to acclimatise. Try your wetsuit at least once." },
  ],
  Cycling: [
    { from: 12, to: 9, title: "Endurance", text: "One long ride a week, building to 70 km at a chatty pace." },
    { from: 8, to: 5, title: "Hills", text: "Add climbing. Practise eating every 45 minutes on the bike." },
    { from: 4, to: 2, title: "Distance", text: "A 100 km ride three weeks out. Get the bike serviced." },
    { from: 1, to: 0, title: "Taper", text: "Short spins only. Check your tyres and charge your lights." },
  ],
  Football: [
    { from: 8, to: 5, title: "Get the squad together", text: "Weekly five-a-side to settle on positions and subs." },
    { from: 4, to: 2, title: "Sharpen", text: "Short sprints and passing drills. It's a long day of short games." },
    { from: 1, to: 0, title: "Rest", text: "Light kickabout only. Bring snacks: there are breaks between games." },
  ],
};

/** Events that need their own preparation instead of the sport's usual one. */
const EVENT_PREP: Record<string, Phase[]> = {
  "first-fifty-ride": [
    { from: 8, to: 5, title: "Get comfortable", text: "Two rides a week, building from 10 to 25 km. Check your saddle height." },
    { from: 4, to: 2, title: "Go a little further", text: "One longer ride each weekend, up to 40 km. Practise drinking on the move." },
    { from: 1, to: 0, title: "Rest", text: "A short spin only. Pump up your tyres and check your brakes." },
  ],
  "autumn-leaves-10k": [
    { from: 8, to: 6, title: "Build up", text: "Three easy runs a week. Grow your longest one to 6 km." },
    { from: 5, to: 3, title: "Add some pace", text: "One quicker session a week, and a long run up to 9 km." },
    { from: 2, to: 1, title: "Practise", text: "Run 8 km in your race-day kit, then start to ease off." },
    { from: 0, to: 0, title: "Race week", text: "Two short, easy runs, then rest." },
  ],
  "indoor-doubles-day": [
    { from: 6, to: 4, title: "Match play", text: "Play doubles once a week. Work on your return and your volleys." },
    { from: 3, to: 2, title: "Get used to indoors", text: "Book an indoor court if you can. The ball comes through faster." },
    { from: 1, to: 0, title: "Freshen up", text: "Light hitting only, and an early night." },
  ],
  "fell-by-night": [
    { from: 10, to: 7, title: "Build up", text: "Three easy runs a week, one of them off-road." },
    { from: 6, to: 4, title: "Hills", text: "A hill session each week. Practise relaxed descents." },
    { from: 3, to: 2, title: "Run in the dark", text: "Two runs with your head torch, with someone else, on paths you know." },
    { from: 1, to: 0, title: "Taper", text: "Short, easy runs. Charge your torch and check your mandatory kit." },
  ],
  "winter-lights-five-a-side": [
    { from: 6, to: 4, title: "Get the squad together", text: "Weekly five-a-side to settle on positions and subs." },
    { from: 3, to: 2, title: "Sharpen", text: "Short sprints and passing drills." },
    { from: 1, to: 0, title: "Rest", text: "A light kickabout only. Pack warm layers for between games." },
  ],
  "new-year-cold-dip": [
    { from: 8, to: 5, title: "Finish showers cold", text: "Start with 15 seconds of cold water and build up slowly. Practise breathing out calmly." },
    { from: 4, to: 2, title: "Get in the sea", text: "Short dips in cold water, always with other people. Get out while you still feel good." },
    { from: 1, to: 0, title: "Get ready", text: "Pack loose, warm clothes, a hat and a flask." },
  ],
};
export const prepFor = (e: SportsEvent) => EVENT_PREP[e.slug] ?? PREP[e.sport];

/* ---------------------------------------------------------------- calendar */

/** Hours ahead of UTC in London on a date (BST runs from the last Sunday of March to the last Sunday of October). */
function londonOffset(isoDate: string) {
  const y = Number(isoDate.slice(0, 4));
  const lastSunday = (m: number) => { const d = new Date(Date.UTC(y, m + 1, 0)); return d.getUTCDate() - d.getUTCDay(); };
  const md = isoDate.slice(5);
  const start = `03-${String(lastSunday(2)).padStart(2, "0")}`;
  const end = `10-${String(lastSunday(9)).padStart(2, "0")}`;
  return md >= start && md < end ? 1 : 0;
}

/** A London local time on the event day, as a UTC Date. */
export function londonTime(e: SportsEvent, hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return new Date(Date.UTC(+e.date.slice(0, 4), +e.date.slice(5, 7) - 1, +e.date.slice(8, 10), h - londonOffset(e.date), m));
}

export function eventTimes(e: SportsEvent) {
  const sched = scheduleFor(e);
  const startT = sched.find(([, l]) => /start/i.test(l))?.[0] ?? sched[0][0];
  return { start: londonTime(e, sched[0][0]), raceStart: londonTime(e, startT), end: londonTime(e, sched[sched.length - 1][0]) };
}

export function icsFor(slug: string, siteUrl: string) {
  const e = getEvent(slug);
  if (!e) return undefined;
  const { start, end } = eventTimes(e);
  const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  // Lines over 75 octets are folded with a leading space (RFC 5545).
  const fold = (line: string) => {
    const out: string[] = [];
    let rest = line;
    while (Buffer.byteLength(rest) > 75) {
      let n = 74;
      while (Buffer.byteLength(rest.slice(0, n)) > 74) n--;
      out.push(rest.slice(0, n));
      rest = " " + rest.slice(n);
    }
    out.push(rest);
    return out.join("\r\n");
  };
  const url = `${siteUrl}/events/${e.slug}`;
  const schedule = scheduleFor(e).map(([t, l]) => `${t} ${l}`).join("\n");
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Podium//Events//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${e.slug}-${e.date}@podium`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(e.name)}`,
    `LOCATION:${esc(`${e.venue}, ${e.city}`)}`,
    `DESCRIPTION:${esc(`${e.format}. ${e.description}\n\nOn the day (UK time):\n${schedule}\n\n${url}`)}`,
    `URL:${url}`,
    "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", `DESCRIPTION:${esc(`${e.name} is tomorrow`)}`, "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ];
  return { filename: `${e.slug}.ics`, body: lines.map(fold).join("\r\n") + "\r\n" };
}
