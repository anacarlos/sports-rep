// "What to wear" guides: one page each at /style-guides/<slug>.
// Write a new one only when the advice is really different from the others. Product facts must match lib/catalog.ts,
// and anything about an event must match lib/guides.ts.

export type Outfit = {
  slug: string;
  /** Short name for cards and links. */
  name: string;
  /** Page heading and search title. */
  title: string;
  description: string;
  /** The quick answer, first thing on the page. */
  answer: string;
  /** The outfit, most useful first: [product slug, why it's here]. The first is the page's photo unless there's an event. */
  pieces: [string, string][];
  /** What to change: [when, what to do]. */
  swaps: [string, string][];
  /** Things Podium doesn't sell. */
  bring: string[];
  tips: string[];
  faqs: [string, string][];
  event?: string;
  plan?: string;
};

export const outfits: Outfit[] = [
  {
    slug: "what-to-wear-half-marathon", name: "Half marathon", title: "What to Wear for a Half Marathon",
    description: "A simple half marathon outfit: long sleeve, light shorts and a layer for the start line, with swaps for warm, wet and freezing days.",
    answer: "Wear a light long sleeve and running shorts, and keep a warm vest on until just before the start. Dress for how you'll feel at 5 km, not on the start line: you should be slightly cold while you wait.",
    pieces: [
      ["stride-long-sleeve", "A thin merino blend copes with a cold start and a warm finish. Push the sleeves up as you heat up."],
      ["ease-short-5", "At 82 g with a built-in brief, there's little to rub over 21 km. The rear zip pocket holds a gel."],
      ["drift-packable-vest", "For the wait before the start and the walk back afterwards, when you cool down fast."],
    ],
    swaps: [
      ["Below about 5°C", "Swap the shorts for the Contour Tight and add thin gloves you can tuck away."],
      ["Above about 15°C", "Wear a light T-shirt instead of the long sleeve."],
      ["Steady rain", "Skip the jacket unless it's cold too. A shell gets hot at race pace, and a fitted top dries as you run."],
    ],
    bring: ["Running shoes you've already worn for long runs", "Running socks, not cotton", "Anti-chafing balm", "A safety pin or belt for your number"],
    tips: ["Wear the whole outfit on at least one long run of 14 km or more.", "Put your gel in the pocket and check that it doesn't bounce.", "Give a friend your vest at the start, or use the bag drop if your race has one."],
    faqs: [
      ["Should I wear shorts or tights for a half marathon?", "Shorts suit most people above about 5°C, because you warm up within the first few kilometres. Choose tights if it's colder, or if your thighs tend to rub."],
      ["Can I wear something new on race day?", "It's better not to. A seam you don't notice over 5 km can hurt by 15 km, so save new kit for training first."],
    ],
    event: "coastal-half-marathon", plan: "half-marathon",
  },
  {
    slug: "what-to-wear-trail-running-30k", name: "30K trail run", title: "What to Wear for a 30K Trail Run",
    description: "What to wear and carry for a long mountain trail run: waterproof shell, tights, merino layer, and the safety kit most races ask for.",
    answer: "Wear tights and a merino long sleeve, and carry a waterproof shell with taped seams. On the fells the weather at the top can be very different from the start, so the outfit has to work when you're moving slowly too.",
    pieces: [
      ["ridge-trail-shell", "Fully taped and 210 g, with a hood that adjusts. It packs into its own chest pocket, so there's no excuse to leave it behind."],
      ["contour-tight", "Covers your legs from wind, bracken and scrapes. The zip pocket fits a phone and a key."],
      ["stride-long-sleeve", "Merino keeps regulating when it's damp, which matters on a long climb followed by a cold ridge."],
      ["drift-packable-vest", "Packs into its hand pocket and still insulates when damp. It can be the warm layer in your bag."],
    ],
    swaps: [
      ["A warm, settled day", "Start in the Ease Short, but keep the shell and warm layer in your bag."],
      ["Wind on the tops", "Put the shell on before you reach the ridge, not once you're cold."],
      ["Heavy rain from the start", "Wear the shell and open the pit zips on the climbs."],
    ],
    bring: ["Trail shoes with grip", "Hat and gloves", "Whistle and foil blanket", "At least 500 ml of water", "A running vest or pack that doesn't bounce"],
    tips: ["Check your race's mandatory kit list first. It always comes before advice like this.", "Do one long training run with everything packed.", "Keep the shell at the top of your bag."],
    faqs: [
      ["Do I really need a waterproof jacket if it's sunny?", "For a mountain race, yes. Many make it compulsory, including our Ridgeline Trail 30K, which asks for a waterproof jacket with taped seams."],
      ["Are tights or shorts better for trail running?", "Tights protect you from scrapes and cold wind. Shorts are cooler and dry faster. On an exposed 30K in spring, we'd choose tights."],
    ],
    event: "ridgeline-trail-30k", plan: "trail-30k",
  },
  {
    slug: "what-to-wear-grass-court-tennis", name: "Grass-court tennis", title: "What to Wear for Grass-Court Tennis",
    description: "Dress for a day of tennis on grass: a light polo, skirt or shorts, mostly white, with a warm layer and the right shoes for the court.",
    answer: "Wear a breathable polo with a pleated skirt or light shorts, in mostly white or pale colours. Many grass clubs ask for white, and all of them care about your shoes: flat soles or proper grass-court ones.",
    pieces: [
      ["baseline-court-polo", "Airy piqué with vented sides, cut so it doesn't ride up when you serve. Choose Mist or Cream for a club that asks for pale clothing."],
      ["rally-pleated-skirt", "Built-in shorts with ball pockets on both legs. It comes in Mist, the palest colour."],
      ["rest-day-crew", "For between matches and for lunch, when the breeze gets up. Cream goes with the rest."],
    ],
    swaps: [
      ["You'd rather wear shorts", "The Volley Court Short comes in Mist, and its pockets hold two balls each."],
      ["A cool morning", "Warm up in the crew and take it off once you're moving."],
      ["A hot afternoon", "Take a second top and change at lunch."],
    ],
    bring: ["Flat-soled or grass-court shoes, with no pimpled soles unless the club allows them", "White socks", "A cap and sunscreen", "A spare top"],
    tips: ["Look up the club's dress code before you pack. \"Mostly white\" and \"all white\" aren't the same.", "Practise serving in the outfit: that's when a top rides up.", "Cream can look yellow beside bright white, so check them together at home."],
    faqs: [
      ["Do you have to wear white to play tennis on grass?", "It depends on the club. Some insist on all white, while others only suggest it. Our Grass Court Pro-Am asks for mostly white clothing."],
      ["Can I wear running shoes on a grass court?", "It's best not to. Their tread can mark the grass, and they give little support when you move sideways."],
    ],
    event: "grass-court-pro-am",
  },
  {
    slug: "what-to-wear-open-water-swimming", name: "Open-water swim", title: "What to Wear for an Open-Water Swim",
    description: "What to wear in the water, and straight after, for an open-water mile: swimsuit, when you need a wetsuit, and layers for warming up quickly.",
    answer: "Wear a snug, supportive swimsuit, with a wetsuit over it if the water is cold. Plan what you'll put on afterwards just as carefully, because you keep cooling down for a while after you get out.",
    pieces: [
      ["tidal-swim-suit", "A racer back and snug fit that stay put, whether you swim in it alone or under a wetsuit."],
      ["rest-day-crew", "Thick, relaxed cotton that's easy to pull on with cold hands, once you're dry."],
      ["drift-packable-vest", "Goes on top. The filling keeps insulating even if your hair drips on it."],
    ],
    swaps: [
      ["Water below about 16°C", "Wear a wetsuit, such as the Harbour Wetsuit, over the swimsuit. At our Dawn Open-Water Mile it's recommended below 16°C and required below 14°C."],
      ["A windy shore", "Get the wet suit off and dry layers on first, then find your friends."],
      ["You'd rather swim in shorts", "The Current Swim Short is cut close enough to swim in. Under a wetsuit, wear something tighter, because loose fabric bunches up."],
      ["Strong sun", "The suit's fabric is UPF 50+, but your shoulders and arms still need waterproof sunscreen."],
    ],
    bring: ["Goggles, and a spare pair", "A bright swim cap", "A tow float, unless your event says otherwise", "A big towel or changing robe", "A warm hat and a hot drink for afterwards"],
    tips: ["Lay your dry clothes out in the order you'll put them on.", "Practise in open water with someone else before the event, never alone.", "Rinse the suit in cold water afterwards to help it last."],
    faqs: [
      ["Do I need a wetsuit for open-water swimming?", "Below about 16°C, most people are safer and happier in one. Above that it's a choice, unless your event has its own rule."],
      ["What do you wear under a wetsuit?", "A close-fitting swimsuit. Anything loose bunches up and rubs."],
    ],
    event: "dawn-open-water-mile", plan: "open-water-mile",
  },
  {
    slug: "what-to-wear-long-bike-ride", name: "Long bike ride", title: "What to Wear for a Long Bike Ride",
    description: "What to wear for a 100 km sportive in the UK: a jersey with real pockets, a packable layer for descents, and what to change in the cold or rain.",
    answer: "Wear a close-fitting jersey with rear pockets and padded shorts, and take a layer that packs small. On a long rolling ride you'll sweat on the climbs and chill on the way down, so you want something you can put on and take off without stopping for long.",
    pieces: [
      ["cadence-cycling-jersey", "Three deep pockets for food and a spare tube, a hidden zip pocket for keys, and mesh sides for the climbs."],
      ["long-mile-bib-short", "The pad is made for rides over three hours, and the straps mean there's no waistband digging in. Wear them without underwear."],
      ["drift-packable-vest", "Keeps your chest warm on descents and folds into its own hand pocket, then into your jersey."],
      ["rest-day-crew", "For the café, the train or the drive home."],
    ],
    swaps: [
      ["A cold start", "Wear the Stride Long Sleeve under the jersey. It's thin enough not to bunch."],
      ["Rain in the forecast", "Take the Ridge Trail Shell instead of the vest. Its hood is made to work with a helmet."],
      ["Dry but windy", "Take the Gust Wind Jacket. It weighs 135 g and blocks the wind, but it isn't waterproof."],
      ["A hot day", "Leave the vest at home and use the space for a second bottle's worth of drink mix."],
    ],
    bring: ["A helmet, which most sportives require", "Gloves and glasses", "A spare tube, levers and a pump", "Food for every hour of riding"],
    tips: ["Load your pockets with the heaviest thing in the middle.", "Try the jersey while leaning forward on the bike, not standing up. It should feel short at the front.", "Eat before you're hungry, and put the wrappers in one pocket."],
    faqs: [
      ["Do I need padded shorts for 100 km?", "You'll be glad of them. Choose a pair that fits closely, like the Long Mile Bib Short, and test it on a two-hour ride first."],
      ["Is a cycling jersey better than a T-shirt?", "For a long ride, yes. It has pockets you can reach while riding, stays down at the back and doesn't flap."],
    ],
    event: "hill-and-coast-sportive",
  },
  {
    slug: "what-to-wear-five-a-side-football", name: "Five-a-side football", title: "What to Wear for Five-a-Side Football",
    description: "What to wear for five-a-side on 3G and astro pitches: shorts, tights for warmth and grazes, the right shoes, and a layer for between games.",
    answer: "Wear light shorts and a T-shirt or your team shirt, with tights underneath if it's cold or the pitch is rough. The most important choice is your shoes: astro or flat trainers, because metal studs aren't usually allowed.",
    pieces: [
      ["ease-short-5", "Light and short enough to turn and sprint in. Take everything out of the pocket before you play."],
      ["contour-tight", "Worn under the shorts, they keep your legs warm while you're subbed off and help protect them from turf grazes."],
      ["rest-day-crew", "Pull it on between games. A tournament is mostly short bursts and long waits."],
    ],
    swaps: [
      ["A warm day", "Leave out the tights."],
      ["A cold evening under the lights", "Add the Stride Long Sleeve under your team shirt."],
      ["You're in goal", "Wear the tights whatever the weather. You'll be on the ground more than anyone."],
    ],
    bring: ["Astro or flat trainers", "Shin pads and long socks", "Two tops in different colours, in case of a clash", "Water and snacks for a full day"],
    tips: ["Check the pitch rules before you buy shoes.", "Put your crew on as soon as you come off, before you feel cold.", "Take off watches and jewellery."],
    faqs: [
      ["Can I wear football boots on a 3G pitch?", "Moulded studs are often fine and metal ones usually aren't. For our Goals for Good day, it's astro or flat trainers."],
      ["Should I wear tights under football shorts?", "It's a good idea in the cold or on abrasive turf. In official matches they may need to match your shorts, so ask your organiser."],
    ],
    event: "goals-for-good-five-a-side",
  },
  {
    slug: "what-to-wear-running-cold-weather", name: "Cold morning run", title: "What to Wear Running in Cold Weather",
    description: "How to layer for a cold run without overheating, by temperature: tights, a merino long sleeve and a vest, plus what to do about hands and ears.",
    answer: "Wear tights, a merino long sleeve and an insulated vest. A useful rule is to dress as if it were about 10°C warmer than it is, because that's roughly how much running heats you up.",
    pieces: [
      ["contour-tight", "Brushed inside for warmth, with a waistband that stays up when you're moving."],
      ["stride-long-sleeve", "Merino stays comfortable when you sweat, and the thumb loops cover the gap at your wrists. There's reflective trim at the back of the neck."],
      ["drift-packable-vest", "Warms your body and leaves your arms free. Pack it into its pocket when you've warmed up."],
    ],
    swaps: [
      ["5 to 10°C", "Leave out the vest. A long sleeve is enough once you're moving."],
      ["Below 0°C", "Wear all three and add a hat and proper gloves. Slow down and watch for ice."],
      ["Cold and wet", "Swap the vest for the Ridge Trail Shell, because staying dry matters more than padding."],
    ],
    bring: ["Gloves and a headband or hat", "A light and something reflective if it's dark", "Shoes with grip"],
    tips: ["Leave the house feeling a bit chilly. If you're cosy at the door, you're wearing too much.", "Warm up indoors for two minutes first.", "Change out of damp clothes as soon as you get home."],
    faqs: [
      ["When is it cold enough for running tights?", "Many runners switch at around 5 to 8°C. If your knees feel stiff or cold in shorts, go by that instead of the number."],
      ["Is merino good for running?", "Yes, especially in the cold. It stays comfortable when damp and doesn't smell quickly, so you can wear it more than once between washes."],
    ],
    plan: "first-5k",
  },
  {
    slug: "what-to-wear-running-in-the-rain", name: "Running in the rain", title: "What to Wear Running in the Rain",
    description: "Should you wear a jacket to run in the rain? It depends on the cold. What to wear for warm rain, cold rain and long wet runs, and how to stop chafing.",
    answer: "If it's cold or you'll be out for long, wear a breathable waterproof shell over one thin layer. If it's warm, skip the jacket: you'll get wet either way, and light, close-fitting kit dries as you go.",
    pieces: [
      ["ridge-trail-shell", "Taped seams keep the rain out and pit zips let the heat go. It packs away when it stops."],
      ["stride-long-sleeve", "One thin merino layer under the shell is plenty for most wet days."],
      ["ease-short-5", "Bare legs dry faster than wet fabric. The light ripstop holds little water."],
    ],
    swaps: [
      ["Warm rain", "Leave the shell at home and run in a fitted top and shorts."],
      ["Below about 8°C", "Swap the shorts for the Contour Tight."],
      ["Just a shower", "The Drift Packable Vest has a water-repellent finish, which is enough for a few minutes of drizzle but not for steady rain."],
    ],
    bring: ["A cap, to keep rain out of your eyes", "Anti-chafing balm", "A sandwich bag for your phone", "A dry top for afterwards"],
    tips: ["Zip the shell up before you go out, then open the vents after ten minutes.", "Avoid cotton. It soaks up water, gets heavy and rubs.", "Stuff wet shoes with newspaper, and keep them away from the radiator."],
    faqs: [
      ["Is it OK to run in the rain?", "Yes, with grippy shoes and something bright so that drivers can see you. Stay in if there's lightning, flooding or ice."],
      ["Waterproof or water-repellent: what's the difference?", "Water-repellent fabric sheds light rain for a while. Waterproof fabric with taped seams keeps out steady rain. For more than drizzle, you want the second."],
    ],
  },
  {
    slug: "what-to-wear-running-hot-weather", name: "Summer run", title: "What to Wear Running in Hot Weather",
    description: "Stay cool on a summer run with light shorts and a loose, pale top. Plus when to run, what to drink, and the signs that you should stop.",
    answer: "Wear the lightest shorts you have and a thin, loose, pale top. In real heat, what you wear matters less than when you run: go early or late, slow down and carry water.",
    pieces: [
      ["ease-short-5", "82 g of ripstop with a built-in brief, so there's one layer instead of two."],
      ["breeze-running-singlet", "74 g of open mesh, with wide armholes that don't rub. It lets heat out where you need it most."],
    ],
    swaps: [
      ["Strong sun on your shoulders", "Swap the singlet for the Tempo Training Tee, or use plenty of sunscreen."],
      ["Your thighs rub", "Use balm under the short's liner."],
      ["A cool early start", "The Stride Long Sleeve is light enough to tie round your waist."],
    ],
    bring: ["A cap and sunglasses", "Sunscreen", "Water for anything over about 40 minutes", "A route with shade"],
    tips: ["Choose the singlet in Mist: pale colours take in less heat from the sun.", "Run by effort, not pace. It's normal to be slower in the heat.", "Give yourself one to two weeks to get used to hot weather."],
    faqs: [
      ["What colours are best for running in the heat?", "Pale ones. Dark fabric absorbs more heat from direct sun."],
      ["When is it too hot to run?", "There's no single number, because humidity and shade matter too. Stop, cool down and get help if you feel dizzy, sick, confused or stop sweating. If you have a health condition, ask your doctor first."],
    ],
  },
  {
    slug: "what-to-wear-to-the-gym", name: "Gym session", title: "What to Wear to the Gym",
    description: "A simple gym outfit for weights, classes and cardio: squat-proof tights or light shorts, a breathable top, and a warm layer for the way home.",
    answer: "Wear something that stays put when you bend, lift and lie down. Squat-proof tights or light shorts with a top that isn't too loose will cover weights, classes and the treadmill.",
    pieces: [
      ["contour-tight", "Four-way stretch and squat-proof, with a wide waistband that doesn't roll. Your phone goes in the zip pocket."],
      ["tempo-training-tee", "Dries fast and is long enough to stay tucked in when you reach overhead. Flatlock seams don't rub under a bar."],
      ["rest-day-crew", "For the warm-up and the journey home."],
    ],
    swaps: [
      ["Mostly cardio or a hot studio", "Swap the tights for the Ease Short."],
      ["You want more support", "Wear the Hold Sports Bra. It's medium support, so choose a firmer one for lots of running or jumping."],
      ["A cold gym", "Wear the Stride Long Sleeve instead of the tee."],
      ["Tights feel too tight", "Go up a size. The Contour Tight is compressive, and a bigger size feels softer."],
      ["Straight from work", "The crew over tights looks like normal clothes on the way in."],
    ],
    bring: ["Flat, stable shoes for lifting, or cushioned ones for the treadmill", "A towel and water bottle", "A padlock"],
    tips: ["Do a deep squat in front of a mirror in good light before you wear new tights out.", "Tuck in loose tops for anything on a cable machine or upside down.", "Wash tights without softener, which can spoil the stretch."],
    faqs: [
      ["What should a beginner wear to the gym?", "Anything comfortable you can move in, with closed shoes. You don't need special clothes to start. Upgrade the thing that annoys you first."],
      ["Are tights or shorts better for lifting?", "Tights protect your shins and knees and stay in place. Shorts are cooler. Both work, so choose the one you won't keep adjusting."],
    ],
  },
  {
    slug: "what-to-wear-hill-walking", name: "Hill walk", title: "What to Wear for a Day of Hill Walking",
    description: "How to layer for a UK hill walk: a merino base, a warm vest and a waterproof shell, plus the boots and safety kit to take with you.",
    answer: "Wear three light layers: one next to your skin that dries quickly, one for warmth and a waterproof on top. You'll add and remove them all day, so thin layers beat one thick coat.",
    pieces: [
      ["stride-long-sleeve", "Your base layer. Merino copes with a sweaty climb and stays fresh for days."],
      ["drift-packable-vest", "Your warm layer. It packs down small and still insulates if it gets damp."],
      ["ridge-trail-shell", "Your waterproof. Pit zips help on long climbs, and it weighs 210 g in your bag."],
      ["contour-tight", "Stretchy enough for steep steps, with a zip pocket for your phone."],
    ],
    swaps: [
      ["A short, low walk in good weather", "The vest over a long sleeve is enough, but keep the shell in your bag."],
      ["Winter or high ground", "Add a thicker fleece, a hat and gloves. This outfit alone isn't warm enough to stop for long in the cold."],
      ["Brambles or rough scrambling", "Wear tougher walking trousers instead of tights."],
    ],
    bring: ["Walking boots or shoes with grip", "A map and compass, and know how to use them", "Food, water and a head torch", "Hat, gloves and a spare warm layer"],
    tips: ["Take a layer off before the climb, not halfway up it.", "Put the vest on as soon as you stop for lunch.", "Check a mountain weather forecast, and tell someone your route."],
    faqs: [
      ["Can I wear leggings for hiking?", "Yes, on good paths in mild weather. They stretch well and dry quickly, but they won't keep out rain or thorns."],
      ["Should I wear jeans for hill walking?", "No. Wet denim is heavy, cold and slow to dry."],
    ],
    plan: "hill-day-ready",
  },
  {
    slug: "what-to-wear-on-a-rest-day", name: "Rest day", title: "What to Wear on a Rest Day",
    description: "Comfortable clothes for recovery days, travel and the morning after a race: a heavyweight crew, soft layers, and what to avoid on tired legs.",
    answer: "Wear loose, soft layers that you can move in. A heavyweight crew and easy bottoms cover a slow walk, some stretching and the sofa. Tired muscles feel the cold, so take a warm layer when you go out.",
    pieces: [
      ["rest-day-crew", "420 gsm organic cotton with a relaxed fit. It's garment dyed, so it feels worn in from the first day."],
      ["drift-packable-vest", "Over the crew for a walk. It packs into its pocket if you warm up."],
      ["homeward-jogger", "Soft cotton with a tapered leg and pockets. Loose enough to stretch in, tidy enough for the shops."],
    ],
    swaps: [
      ["Yoga or a long stretch", "Swap the joggers for the Contour Tight. Go up a size if you want them soft rather than supportive."],
      ["A long journey", "Wear the crew and keep the vest in your bag. It doubles as a small pillow."],
      ["A warm day", "Wear the Ease Short with the crew over your shoulders for later."],
    ],
    bring: ["Comfortable shoes you don't have to think about", "A water bottle", "Something to read"],
    tips: ["Wash the crew with similar colours, because it's garment dyed.", "Dry it flat to keep its shape.", "A 20-minute walk usually helps stiff legs more than sitting still all day."],
    faqs: [
      ["Do compression tights help recovery?", "Some people find that their legs feel better in them. The evidence is mixed, so wear them if they're comfortable and don't worry if they aren't."],
      ["What does 420 gsm mean?", "It's the weight of the fabric in grams per square metre. For a sweatshirt, 420 is heavy: it's warm, and it holds its shape."],
    ],
  },
];

export const getOutfit = (slug: string) => outfits.find((o) => o.slug === slug);
export const outfitsWith = (productSlug: string) => outfits.filter((o) => o.pieces.some(([s]) => s === productSlug));
export const outfitForEvent = (eventSlug: string) => outfits.find((o) => o.event === eventSlug);
