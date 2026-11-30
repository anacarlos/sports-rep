// Workout plans for running, swimming and hiking. Demo content: general guidance, not medical advice.

export const PLAN_SPORTS = ["Running", "Swimming", "Hiking"] as const;
export type PlanSport = (typeof PLAN_SPORTS)[number];
export type Level = "Beginner" | "Intermediate" | "Advanced";

export type Plan = {
  slug: string;
  sport: PlanSport;
  level: Level;
  name: string;
  goal: string;
  weeks: number;
  perWeek: string; // sessions per week
  time: string; // typical time per week
  /** A typical week from the middle of the plan: [day, session]. */
  week: [string, string][];
  /** How the plan builds, in order. */
  phases: { weeks: string; focus: string; text: string }[];
  /** Pieces from the collection that suit the plan. */
  kit: string[];
  /** An event the plan prepares you for, if there is one. */
  event?: string;
};

export const plans: Plan[] = [
  /* ---------------------------------------------------------------- running */
  {
    slug: "first-5k", sport: "Running", level: "Beginner", name: "First 5K",
    goal: "Go from walking to running 5 km without stopping.",
    weeks: 8, perWeek: "3 sessions", time: "1½ hours a week",
    week: [
      ["Mon", "Rest"],
      ["Tue", "Walk–run: 6 × (3 min run, 90 s walk)"],
      ["Wed", "Rest or a 20-minute walk"],
      ["Thu", "Walk–run: 5 × (4 min run, 1 min walk)"],
      ["Fri", "Rest"],
      ["Sat", "Easy continuous run, 15–20 min"],
      ["Sun", "Rest or gentle stretching"],
    ],
    phases: [
      { weeks: "Weeks 1–2", focus: "Walk–run", text: "Short runs of 1–2 minutes between brisk walks. Finish every session feeling you could do more." },
      { weeks: "Weeks 3–5", focus: "Longer runs", text: "Run intervals grow to 4–5 minutes while the walks shrink." },
      { weeks: "Weeks 6–8", focus: "Continuous", text: "Run 20, then 25, then 30 minutes without walking. Week 8 ends with your 5 km." },
    ],
    kit: ["stride-long-sleeve", "ease-short-5"],
  },
  {
    slug: "half-marathon", sport: "Running", level: "Intermediate", name: "10K to half marathon",
    goal: "Turn a comfortable 10 km into a strong 21.1 km.",
    weeks: 10, perWeek: "4 sessions", time: "3½–4½ hours a week",
    week: [
      ["Mon", "Rest"],
      ["Tue", "Intervals: 6 × 800 m at 10K pace, 2 min jog between"],
      ["Wed", "Easy run, 40 min"],
      ["Thu", "Tempo: 20 min comfortably hard inside a 45-minute run"],
      ["Fri", "Rest"],
      ["Sat", "Strength and mobility, 30 min"],
      ["Sun", "Long run, 14–16 km at a chatty pace"],
    ],
    phases: [
      { weeks: "Weeks 1–3", focus: "Base", text: "Mostly easy running. Long run grows from 10 to 13 km." },
      { weeks: "Weeks 4–7", focus: "Build", text: "Weekly intervals and tempo. Long run reaches 18 km in week 7." },
      { weeks: "Weeks 8–9", focus: "Sharpen", text: "Race-pace sections in the long run. Practise race-day food and kit." },
      { weeks: "Week 10", focus: "Taper", text: "Half the volume, a few short strides, then race." },
    ],
    kit: ["stride-long-sleeve", "ease-short-5", "contour-tight"],
    event: "coastal-half-marathon",
  },
  {
    slug: "trail-30k", sport: "Running", level: "Advanced", name: "Trail 30K",
    goal: "Run 30 km of fell and trail with 1,400 m of climbing.",
    weeks: 12, perWeek: "5 sessions", time: "5–7 hours a week",
    week: [
      ["Mon", "Rest"],
      ["Tue", "Hill repeats: 8 × 2 min uphill hard, jog down"],
      ["Wed", "Easy run, 50 min, on soft ground"],
      ["Thu", "Strength: single-leg work, step-ups and core, 40 min"],
      ["Fri", "Easy run, 30 min, or rest"],
      ["Sat", "Long trail run, 2½–3½ hours, walking the steep climbs"],
      ["Sun", "Recovery run, 40 min, on tired legs"],
    ],
    phases: [
      { weeks: "Weeks 1–4", focus: "Time on feet", text: "Build weekly hours on mixed ground. Learn to walk climbs efficiently." },
      { weeks: "Weeks 5–8", focus: "Climb and descend", text: "Hill sessions every week. Practise fast, relaxed descents." },
      { weeks: "Weeks 9–10", focus: "Rehearse", text: "A 4-hour day out with your full mandatory kit and race food." },
      { weeks: "Weeks 11–12", focus: "Taper", text: "Cut volume by 40%, then half again in race week." },
    ],
    kit: ["ridge-trail-shell", "contour-tight", "drift-packable-vest"],
    event: "ridgeline-trail-30k",
  },

  /* ---------------------------------------------------------------- swimming */
  {
    slug: "confident-1000m", sport: "Swimming", level: "Beginner", name: "Confident 1,000 m",
    goal: "Swim 1,000 m of front crawl in the pool without stopping.",
    weeks: 6, perWeek: "3 sessions", time: "1½–2 hours a week",
    week: [
      ["Mon", "Rest"],
      ["Tue", "Drills: 8 × 25 m kicking with a float, 6 × 50 m easy"],
      ["Wed", "Rest"],
      ["Thu", "Breathing: 10 × 50 m breathing every 3 strokes, 30 s rest"],
      ["Fri", "Rest"],
      ["Sat", "Endurance: 4 × 150 m, 45 s rest"],
      ["Sun", "Rest or an easy walk"],
    ],
    phases: [
      { weeks: "Weeks 1–2", focus: "Technique", text: "Body position, kicking from the hips and relaxed breathing." },
      { weeks: "Weeks 3–4", focus: "Longer repeats", text: "Repeats grow from 50 to 200 m with shorter rests." },
      { weeks: "Weeks 5–6", focus: "Continuous", text: "400 m, then 600 m, then your 1,000 m swim." },
    ],
    kit: ["tidal-swim-suit", "rest-day-crew"],
  },
  {
    slug: "open-water-mile", sport: "Swimming", level: "Intermediate", name: "Open-water mile",
    goal: "Swim 1.6 km in open water, calmly and in a straight line.",
    weeks: 8, perWeek: "3–4 sessions", time: "3 hours a week",
    week: [
      ["Mon", "Rest"],
      ["Tue", "Pool: 10 × 100 m at a steady pace, 20 s rest"],
      ["Wed", "Rest"],
      ["Thu", "Pool: sighting drill, lifting your eyes every 6 strokes, 1,500 m total"],
      ["Fri", "Rest"],
      ["Sat", "Open water: 30–45 min with a buddy or a supervised group"],
      ["Sun", "Optional easy pool swim, 1,000 m"],
    ],
    phases: [
      { weeks: "Weeks 1–3", focus: "Pool distance", text: "Build to 2,000 m sessions. Practise bilateral breathing." },
      { weeks: "Weeks 4–6", focus: "Open water", text: "Weekly open-water swims. Practise sighting, starts and turning at buoys." },
      { weeks: "Weeks 7–8", focus: "Settle in", text: "A full 1.6 km open-water rehearsal, then shorter cold-water dips." },
    ],
    kit: ["tidal-swim-suit", "drift-packable-vest", "rest-day-crew"],
    event: "dawn-open-water-mile",
  },
  {
    slug: "swim-3k", sport: "Swimming", level: "Advanced", name: "3 km endurance",
    goal: "Hold a strong, even pace over 3 km.",
    weeks: 8, perWeek: "4 sessions", time: "4–5 hours a week",
    week: [
      ["Mon", "Threshold: 15 × 100 m at a hard, even pace, 15 s rest"],
      ["Tue", "Rest"],
      ["Wed", "Technique and pull buoy: 2,500 m mixed"],
      ["Thu", "Speed: 12 × 50 m fast, 30 s rest, inside a 2,500 m session"],
      ["Fri", "Rest"],
      ["Sat", "Long swim: 3 × 1,000 m, 1 min rest"],
      ["Sun", "Rest or dryland strength, 30 min"],
    ],
    phases: [
      { weeks: "Weeks 1–3", focus: "Volume", text: "Sessions grow to 3,000 m. Keep most of it steady." },
      { weeks: "Weeks 4–6", focus: "Pace", text: "Threshold sets every week. Note your 100 m pace and keep it even." },
      { weeks: "Weeks 7–8", focus: "Test", text: "A continuous 3 km time trial in week 7, then an easy week." },
    ],
    kit: ["tidal-swim-suit", "rest-day-crew"],
  },

  /* ---------------------------------------------------------------- hiking */
  {
    slug: "weekend-walker", sport: "Hiking", level: "Beginner", name: "Weekend walker",
    goal: "Enjoy a 15 km countryside walk with a few gentle hills.",
    weeks: 6, perWeek: "3 sessions", time: "3–4 hours a week",
    week: [
      ["Mon", "Rest"],
      ["Tue", "Brisk walk, 40 min"],
      ["Wed", "Rest"],
      ["Thu", "Strength: squats, lunges and calf raises, 20 min"],
      ["Fri", "Rest"],
      ["Sat", "Long walk, 8–12 km, on paths and gentle hills"],
      ["Sun", "Rest or an easy stroll"],
    ],
    phases: [
      { weeks: "Weeks 1–2", focus: "Get moving", text: "Walk most days. Long walk of 6–8 km on easy ground." },
      { weeks: "Weeks 3–4", focus: "Add hills", text: "Long walk grows to 10–12 km with some climbing. Break in your boots." },
      { weeks: "Weeks 5–6", focus: "Go long", text: "A 15 km walk with a packed lunch and a light daypack." },
    ],
    kit: ["drift-packable-vest", "rest-day-crew"],
  },
  {
    slug: "hill-day-ready", sport: "Hiking", level: "Intermediate", name: "Hill day ready",
    goal: "Climb a 900 m summit and get back down with energy to spare.",
    weeks: 8, perWeek: "3–4 sessions", time: "4–6 hours a week",
    week: [
      ["Mon", "Rest"],
      ["Tue", "Stairs or hill repeats with a 6 kg pack, 45 min"],
      ["Wed", "Easy walk or cycle, 45 min"],
      ["Thu", "Strength: step-ups, split squats and core, 30 min"],
      ["Fri", "Rest"],
      ["Sat", "Hill walk, 4–6 hours, 500–800 m of ascent"],
      ["Sun", "Recovery walk, 30 min"],
    ],
    phases: [
      { weeks: "Weeks 1–3", focus: "Leg strength", text: "Stairs and step-ups twice a week. Long walks with some ascent." },
      { weeks: "Weeks 4–6", focus: "Carry and climb", text: "Add pack weight gradually. Practise steady pacing on long climbs." },
      { weeks: "Weeks 7–8", focus: "Summit day", text: "A full hill day with navigation, food and layers, then an easy week." },
    ],
    kit: ["ridge-trail-shell", "drift-packable-vest", "stride-long-sleeve"],
  },
  {
    slug: "multi-day-trek", sport: "Hiking", level: "Advanced", name: "Multi-day trek",
    goal: "Walk 20 km a day for three days in a row, carrying your own kit.",
    weeks: 10, perWeek: "4–5 sessions", time: "6–9 hours a week",
    week: [
      ["Mon", "Rest"],
      ["Tue", "Weighted stairs, 10 kg pack, 60 min"],
      ["Wed", "Easy run or cycle, 45 min"],
      ["Thu", "Strength: deadlifts, step-ups, carries and core, 45 min"],
      ["Fri", "Rest"],
      ["Sat", "Long hike, 18–22 km with a full pack"],
      ["Sun", "Back-to-back hike, 12–15 km on tired legs"],
    ],
    phases: [
      { weeks: "Weeks 1–3", focus: "Base", text: "Weekly long hikes of 15 km. Start strength work twice a week." },
      { weeks: "Weeks 4–7", focus: "Back to back", text: "Long hikes on Saturday and Sunday. Build pack weight to 10–12 kg." },
      { weeks: "Weeks 8–9", focus: "Rehearse", text: "A two-day trip with an overnight stop and all your kit." },
      { weeks: "Week 10", focus: "Rest and pack", text: "Short walks only. Check kit, blister care and your route." },
    ],
    kit: ["ridge-trail-shell", "drift-packable-vest", "rest-day-crew"],
  },
];

export const plansFor = (sport: PlanSport) => plans.filter((p) => p.sport === sport);
