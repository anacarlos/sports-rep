// One page per sport at /sports/<slug>: the pieces, events, plans and outfit guides for it, in one place.
import type { Category, Sport } from "./catalog";
import type { PlanSport } from "./training";

export type SportPage = {
  slug: string;
  name: string;
  title: string;
  description: string;
  lede: string;
  category: Category;
  /** Pieces from other categories that suit this sport too. */
  also: string[];
  sports: Sport[];
  plans?: PlanSport;
  outfits: string[];
  /** How to choose: [question, answer]. */
  choosing: [string, string][];
};

export const sportPages: SportPage[] = [
  {
    slug: "running", name: "Running", title: "Running Clothes, Races and Training Plans",
    description: "Everything for runners on Podium: long sleeves, shorts and a waterproof shell, road and trail races, free training plans and what to wear guides.",
    lede: "Pieces for every kind of run, road and trail races to aim for, and free plans to get you there.",
    category: "Run", also: ["contour-tight", "drift-packable-vest"], sports: ["Running", "Trail"], plans: "Running",
    outfits: ["what-to-wear-half-marathon", "what-to-wear-trail-running-30k", "what-to-wear-running-cold-weather", "what-to-wear-running-in-the-rain", "what-to-wear-running-hot-weather"],
    choosing: [
      ["What should I buy first?", "Shorts and one good long sleeve. Together they cover most of the year. Add a singlet for summer, tights when it gets cold, and a shell if you run in the hills or for long hours."],
      ["Do I need different clothes for trail running?", "Mostly the same, plus a taped waterproof. Many mountain races won't let you start without one."],
      ["How should running clothes fit?", "Close enough not to flap, loose enough to swing your arms. Check the seams under your arms and between your thighs, because that's where rubbing starts."],
    ],
  },
  {
    slug: "gym", name: "Gym and training", title: "Gym Clothes: Tights, Shorts and Layers",
    description: "Gym clothes that stay put: squat-proof tights, light shorts and warm layers, with advice on choosing between them for weights, classes and cardio.",
    lede: "Tights we'd trust in a deep squat, a tee and a sports bra that stay put, and the layers that go with them.",
    category: "Train", also: ["ease-short-5", "stride-long-sleeve", "rest-day-crew"], sports: ["Football"],
    outfits: ["what-to-wear-to-the-gym", "what-to-wear-five-a-side-football", "what-to-wear-on-a-rest-day"],
    choosing: [
      ["How do I know if tights are squat-proof?", "Squat in front of a mirror in bright light. If you can see skin through the fabric, they're too thin or too small."],
      ["Tights or shorts?", "Tights for lifting and cold rooms, shorts for hot classes and cardio."],
      ["Why does the waistband matter?", "A narrow one rolls down when you bend. A high, wide one spreads the pressure and stays where you put it."],
    ],
  },
  {
    slug: "tennis", name: "Tennis", title: "Tennis Clothes: Polos, Skirts and What to Wear",
    description: "Tennis clothes for club days and grass courts: an airy polo, court shorts, a skirt with ball pockets, dress code advice and two tennis events.",
    lede: "Sharp enough for the clubhouse and cut for the serve, with advice on dress codes.",
    category: "Court", also: ["rest-day-crew", "ease-short-5"], sports: ["Tennis"],
    outfits: ["what-to-wear-grass-court-tennis"],
    choosing: [
      ["Do I need to wear white?", "At some clubs, yes. Mist and Cream are our palest colours. Always check the club's own rules."],
      ["What makes a good tennis top?", "Room in the shoulders, a hem that stays down when you reach, and fabric that lets air through."],
      ["Where do the balls go?", "In the Rally Pleated Skirt, in a pocket on each leg of the built-in shorts. The Volley Court Short has deep pockets on both sides that hold two each."],
    ],
  },
  {
    slug: "swimming", name: "Swimming", title: "Swimwear, Wetsuit, Open-Water Events and Plans",
    description: "For pool and open-water swimmers: a swimsuit, swim shorts and a wetsuit, three free swim plans, two open-water events and what to wear afterwards.",
    lede: "Swimwear for lanes and open water, three free plans, a quiet mile at sunrise and a very cold New Year's Day.",
    category: "Swim", also: ["rest-day-crew", "drift-packable-vest"], sports: ["Swim"], plans: "Swimming",
    outfits: ["what-to-wear-open-water-swimming"],
    choosing: [
      ["Can one suit do pool and open water?", "Yes, if it's chlorine-resistant and fits snugly. Loose suits drag, and rub under a wetsuit."],
      ["I'm between sizes. Which should I choose?", "The smaller one, because the fabric relaxes in water."],
      ["How do I make a swimsuit last?", "Rinse it in cold water after every swim, wash it by hand and dry it in the shade. Don't wring it out."],
    ],
  },
  {
    slug: "cycling", name: "Cycling", title: "Cycling Clothes, a First 50 km and a 110 km Sportive",
    description: "Cycling clothes for long days: a jersey with proper pockets, padded bib shorts and a wind jacket, how they should fit, and two rides to enter.",
    lede: "Kit made for long, rolling days, layers for the way down, and two rides to wear it on.",
    category: "Cycle", also: ["drift-packable-vest", "ridge-trail-shell"], sports: ["Cycling"],
    outfits: ["what-to-wear-long-bike-ride"],
    choosing: [
      ["How tight should a cycling jersey be?", "Close to the body when you're leaning forward. If it feels short at the front when you stand up, that's normal."],
      ["What do I need beyond a jersey?", "Padded shorts first: they make the biggest difference on a long ride. You'll also want a helmet, gloves and glasses. We don't sell those three, so try them on at a local bike shop."],
      ["Can I ride in a running jacket?", "Yes, if the hood fits with a helmet or tucks away. The Ridge Trail Shell's hood is helmet-compatible."],
    ],
  },
  {
    slug: "layers", name: "Layers", title: "Sports Layers for Warmth, Travel and Rest Days",
    description: "How to layer for sport: an insulated vest, a crew, a zip hoodie, joggers and a waterproof shell, with advice on what goes on top of what.",
    lede: "What to wear before, after and in between: for cold starts, long journeys and hills.",
    category: "Layers", also: ["ridge-trail-shell", "stride-long-sleeve"], sports: [], plans: "Hiking",
    outfits: ["what-to-wear-hill-walking", "what-to-wear-on-a-rest-day", "what-to-wear-running-cold-weather"],
    choosing: [
      ["In what order do layers go?", "A thin one that dries quickly against your skin, then something warm, then a shell against wind and rain."],
      ["Is cotton a bad idea?", "Not for resting. For exercise it holds sweat and gets cold, so save the Rest Day Crew for before and after."],
      ["How do I look after an insulated vest?", "Wash it rarely, on a gentle cycle, and dry it on low with a clean tennis ball to fluff up the filling. Store it unpacked."],
    ],
  },
];

export const getSportPage = (slug: string) => sportPages.find((s) => s.slug === slug);
/** The sport page for a piece's category. */
export const sportPageFor = (category: Category) => sportPages.find((s) => s.category === category);
