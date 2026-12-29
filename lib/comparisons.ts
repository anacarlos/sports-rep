// "A or B" pages at /compare/<slug>. Only pairs someone would really choose between.
// Price, fabric, fit, care, colours and reviews are filled in from the catalogue on the page itself.

export type Comparison = {
  slug: string;
  a: string;
  b: string;
  description: string;
  /** The quick answer. */
  answer: string;
  chooseA: string[];
  chooseB: string[];
  /** Extra table rows: [what, first piece, second piece]. */
  rows: [string, string, string][];
  /** Is it worth having both? */
  both: string;
  faqs: [string, string][];
};

export const comparisons: Comparison[] = [
  {
    slug: "ridge-trail-shell-vs-drift-packable-vest", a: "ridge-trail-shell", b: "drift-packable-vest",
    description: "Waterproof shell or insulated vest? How the Ridge Trail Shell and Drift Packable Vest compare on rain, warmth, packing and price.",
    answer: "Choose the shell to stay dry and the vest to stay warm. If you can only have one and you go into the hills, get the shell: you can add a jumper for warmth, but nothing else here keeps out steady rain.",
    chooseA: ["You run or walk in the hills", "Your race asks for a taped waterproof jacket", "You need something that works in wind and rain"],
    chooseB: ["You mostly go out on dry, cold days", "You get cold waiting at starts or on the touchline", "You want your arms free"],
    rows: [["Rain", "Waterproof, with taped seams", "Sheds light rain only"], ["Warmth", "Little by itself; it blocks wind", "Warm, even when damp"], ["Packs into", "Its chest pocket", "Its hand pocket"], ["Hood", "Yes, adjustable", "No"]],
    both: "They work well together: the vest underneath and the shell on top is a proper cold, wet weather outfit, and both pack small.",
    faqs: [["Can I wear the vest under the shell?", "Yes. The shell has an athletic fit with room for a mid-layer, so your usual size should work."], ["Is the Drift Packable Vest waterproof?", "No. It has a water-repellent finish, which copes with drizzle but not steady rain."]],
  },
  {
    slug: "drift-packable-vest-vs-rest-day-crew", a: "drift-packable-vest", b: "rest-day-crew",
    description: "A packable vest or a heavyweight sweatshirt? Compare the Drift Packable Vest and Rest Day Crew for warmth, travel, training and everyday wear.",
    answer: "Choose the vest for being active outdoors and the crew for everything afterwards. The vest packs away and copes with damp. The crew is softer and cosier, but it's heavy cotton, so it's slow to dry.",
    chooseA: ["You'll carry it as well as wear it", "It might drizzle", "You want a layer for running, riding or walking"],
    chooseB: ["You want one thing to live in at the weekend", "You need warm arms", "You're changing after a swim or a match"],
    rows: [["Best for", "On the move", "Before, after and at home"], ["If it gets wet", "Still insulates when damp", "Gets heavy and dries slowly"], ["Packs small", "Yes, into its hand pocket", "No"], ["Sleeves", "No", "Yes"]],
    both: "Wear the vest over the crew on a cold day. It's what we suggest for warming up after an open-water swim.",
    faqs: [["Which is warmer?", "It depends where you feel the cold. The vest is warmer for its weight, but the crew covers your arms."], ["Can I exercise in the Rest Day Crew?", "It's fine for a warm-up or a walk. For a run it's too heavy, and cotton holds on to sweat."]],
  },
  {
    slug: "contour-tight-vs-ease-short-5", a: "contour-tight", b: "ease-short-5",
    description: "Tights or shorts for running and the gym? Compare the Contour Tight and Ease Short 5\" on temperature, support, pockets and price.",
    answer: "Choose the shorts for running in mild or warm weather, and the tights for cold days and the gym. Somewhere around 5 to 8°C is where many runners swap from one to the other.",
    chooseA: ["You train in the cold or on trails", "You lift, and want something squat-proof", "You like a held-in feel"],
    chooseB: ["You overheat easily", "You race on the road", "You want the lightest option"],
    rows: [["Best temperature", "Cold to cool", "Mild to hot"], ["Feel", "Compressive", "Light and loose"], ["Pocket", "Back zip, fits a phone and a key", "Rear zip, fits a gel"], ["Liner", "None needed", "Built-in brief"]],
    both: "If you run all year, you'll probably use both. You can also wear the shorts over the tights, as we suggest for five-a-side.",
    faqs: [["Do I wear underwear with the Ease Short?", "You don't need to. It has a built-in brief liner."], ["What if the tights feel too tight?", "They're meant to be compressive. Go up a size for a softer feel."]],
  },
  {
    slug: "stride-long-sleeve-vs-rest-day-crew", a: "stride-long-sleeve", b: "rest-day-crew",
    description: "Merino long sleeve or cotton sweatshirt? What the Stride Long Sleeve and Rest Day Crew are each good at, from running to rest days.",
    answer: "Choose the long sleeve if you're going to sweat, and the crew if you aren't. They're both long-sleeved tops, but one is 160 gsm and made for running, while the other is 420 gsm and made for afterwards.",
    chooseA: ["You need a running or hiking top", "You want something you can wear for several days between washes", "You like thin layers"],
    chooseB: ["You want warmth without exercise", "You prefer a loose fit", "You'll wear it every day"],
    rows: [["Weight of fabric", "160 gsm, thin", "420 gsm, heavy"], ["When you sweat", "Regulates and stays fresh", "Holds moisture"], ["Under a jacket", "Slips under easily", "Bulky"], ["Details", "Thumb loops, reflective trim", "Garment dyed, soft from day one"]],
    both: "The long sleeve fits under the crew, which is handy for cold mornings when you'll be standing around first.",
    faqs: [["Is the Stride Long Sleeve warm enough by itself?", "For running on a cool day, yes. For standing still in the cold, add a layer."], ["Does merino itch?", "Most people find a merino blend like this one soft. If wool usually bothers your skin, be cautious."]],
  },
  {
    slug: "stride-long-sleeve-vs-drift-packable-vest", a: "stride-long-sleeve", b: "drift-packable-vest",
    description: "Building a running wardrobe? Compare the Stride Long Sleeve and Drift Packable Vest, and see which layer to buy first for cold weather.",
    answer: "Buy the long sleeve first. You'll wear it for most runs from autumn to spring, while the vest is an extra for the coldest days and for waiting around.",
    chooseA: ["You're buying your first cold-weather layer", "You run warm", "You want the cheaper option"],
    chooseB: ["You already own a long sleeve", "Your body gets cold but your arms don't", "You need something for before and after races"],
    rows: [["Layer", "Next to your skin", "Over a top"], ["Typical use", "Cool runs, most of the year", "Below about 5°C, or standing still"], ["Packs small", "Folds, but no pocket to pack into", "Yes, into its hand pocket"], ["Wash often?", "Every few wears", "Rarely"]],
    both: "They're made to go together: the vest is sized to layer over a long sleeve. It's our suggestion for a cold morning run.",
    faqs: [["Can I run in an insulated vest?", "Yes, at an easy pace on a cold day. For faster running you'll get too hot, so pack it away once you're warm."], ["Do I need to size up in the vest?", "No. It's a regular fit that already allows for a long sleeve underneath."]],
  },
  {
    slug: "ease-short-5-vs-rally-pleated-skirt", a: "ease-short-5", b: "rally-pleated-skirt",
    description: "Shorts or a skirt for tennis? The Ease Short 5\" and Rally Pleated Skirt compared on ball pockets, dress codes, comfort and price.",
    answer: "For tennis, choose the skirt: it has ball pockets on both legs and comes in a pale colour for strict clubs. Choose the shorts if you mainly run, or want one thing for running and a casual game.",
    chooseA: ["You run more than you play", "You prefer shorts", "You want the lightest option"],
    chooseB: ["You play matches and serve a lot", "Your club asks for white or pale clothing", "You like a bit more coverage at the thigh from built-in shorts"],
    rows: [["Best for", "Running", "Tennis"], ["Tennis balls", "No ball pocket", "Ball pockets on both legs"], ["Underneath", "Built-in brief", "Built-in shorts"], ["Palest colour", "Blush", "Mist"]],
    both: "Only if you do both sports often. For the occasional social game, the shorts are fine.",
    faqs: [["Can you run in the Rally Pleated Skirt?", "For a short, easy run, yes, because it has built-in shorts. For longer runs, the Ease Short is made for it."], ["Do I have to iron the pleats?", "No, and you shouldn't. Line dry it and the pleats reset themselves."]],
  },
  {
    slug: "breeze-running-singlet-vs-stride-long-sleeve", a: "breeze-running-singlet", b: "stride-long-sleeve",
    description: "Singlet or long sleeve for running? Compare the Breeze Running Singlet and Stride Long Sleeve on temperature, sun, chafing and price.",
    answer: "Choose the singlet for warm days and races, and the long sleeve for everything cooler. If you run all year in the UK, the long sleeve will get more use.",
    chooseA: ["You overheat on easy runs", "You race in spring and summer", "You want the lightest top we make"],
    chooseB: ["You run early, late or in winter", "You want one top for running and hiking", "You burn easily in the sun"],
    rows: [["Best temperature", "Warm to hot", "Cold to mild"], ["Weight", "74 g for the whole top", "160 gsm fabric"], ["Smell after a run", "Wash it each time", "Stays fresh for days"], ["Sleeves", "None", "Long, with thumb loops"]],
    both: "A good pair for the year. On a cool race morning, you can wear the long sleeve to warm up and run in the singlet.",
    faqs: [["Will a singlet rub?", "It can if it's too big. This one has wide armholes and no side seams. For long runs, use balm under your arms as well."], ["When is it warm enough for a singlet?", "Many runners switch at about 12 to 15°C. If you're comfortable standing still in a T-shirt, you'll probably be warm enough running in a singlet."]],
  },
  {
    slug: "gust-wind-jacket-vs-ridge-trail-shell", a: "gust-wind-jacket", b: "ridge-trail-shell",
    description: "Wind jacket or waterproof shell? How the Gust Wind Jacket and Ridge Trail Shell compare on rain, breathability, weight and price.",
    answer: "Choose the wind jacket for dry, breezy days and the shell for real rain. The wind jacket is lighter, breathes better and costs a lot less, but it won't keep you dry for long.",
    chooseA: ["You mostly go out when it's dry", "You get sweaty in waterproofs", "You want something light for descents"],
    chooseB: ["You go out whatever the forecast says", "Your race asks for taped seams", "You spend long days in the hills"],
    rows: [["Rain", "A passing shower", "Steady rain, with taped seams"], ["Weight", "135 g", "210 g"], ["Letting heat out", "Vented back", "Pit zips"], ["Reflective trim", "Yes", "No"]],
    both: "If you ride and walk in the hills, both earn their place. If you can only have one, the shell also blocks wind.",
    faqs: [["Is the Gust Wind Jacket waterproof?", "No. It has a water-repellent finish for light showers. For steady rain you need taped seams."], ["Can I use the wind jacket for Ridgeline Trail 30K?", "Not as your mandatory jacket. The race asks for a waterproof with taped seams, so take the shell."]],
  },
  {
    slug: "sunday-zip-hoodie-vs-rest-day-crew", a: "sunday-zip-hoodie", b: "rest-day-crew",
    description: "Zip hoodie or crew-neck sweatshirt? The Sunday Zip Hoodie and Rest Day Crew compared on warmth, layering, fit and price.",
    answer: "Choose the hoodie if you're always taking layers on and off, and the crew if you want the cosiest thing to stay in. The crew is heavier and roomier. The hoodie opens, layers and has a hood.",
    chooseA: ["You warm up in it, then take it off", "You want a hood", "You wear it under a jacket"],
    chooseB: ["You want the heaviest, softest one", "You like a relaxed fit", "You prefer a neat neckline"],
    rows: [["Weight of fabric", "340 gsm, midweight", "420 gsm, heavy"], ["Getting it off", "Two-way zip", "Over your head"], ["Hood", "Yes, lined", "No"], ["Shape", "Regular", "Relaxed"]],
    both: "You probably don't need both. Pick the hoodie for sport and the crew for home.",
    faqs: [["Which is warmer?", "The crew has heavier fabric. With the hood up in a breeze, the hoodie comes close."], ["Can I train in the Sunday Zip Hoodie?", "For a warm-up, yes. Take it off when you start to sweat, because cotton holds on to moisture."]],
  },
  {
    slug: "volley-court-short-vs-rally-pleated-skirt", a: "volley-court-short", b: "rally-pleated-skirt",
    description: "Tennis shorts or a tennis skirt? Compare the Volley Court Short and Rally Pleated Skirt on ball pockets, movement, dress codes and price.",
    answer: "Both are made for tennis, so go with what you like wearing. The shorts are lighter and cost less. The skirt has built-in shorts underneath and looks smarter at a club.",
    chooseA: ["You prefer shorts", "You want four balls on you", "You'll also wear them in the gym"],
    chooseB: ["You like the look of pleats", "You want built-in shorts", "You're dressing for a traditional club"],
    rows: [["Ball pockets", "Both sides, two balls each", "On both legs of the inner shorts"], ["Underneath", "No liner", "Built-in shorts"], ["Palest colour", "Mist", "Mist"], ["Waist", "Drawcord", "Fitted"]],
    both: "Only if you play every week and like to change. One of them is enough for most people.",
    faqs: [["Can I wear shorts at a club that asks for white?", "Usually, yes, if they're pale enough. Choose Mist and check the club's rules."], ["Do the balls bounce about?", "Less than you'd think. The pockets are deep, and most players only carry one or two."]],
  },
];

export const getComparison = (slug: string) => comparisons.find((c) => c.slug === slug);
export const comparisonsWith = (productSlug: string) => comparisons.filter((c) => c.a === productSlug || c.b === productSlug);
