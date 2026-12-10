// The Kit Finder quiz: its questions, the answers they allow, and the result's shape.
// Shared by the quiz in the browser and the server that builds the kit.
import { events, SIZES } from "./catalog";

export type Option = { value: string; label: string; note?: string };
export type Question = { id: ChoiceKey; title: string; intro: string; options: Option[] };

/** The answers picked from a list, one per question. */
export type ChoiceKey = Exclude<keyof Answers, "needs" | "notes">;

export type Answers = {
  sport: string;
  conditions: string;
  level: string;
  goal: string;
  budget: string;
  size: string;
  colours: string;
  /** Extra needs ticked on the last, optional step. */
  needs: string[];
  /** Anything else, in their own words. */
  notes: string;
};

export const NOTES_MAX = 400;

/** Common extra needs. `hint` tells the AI (and the fallback rules) what each one means for kit. */
export const NEEDS: { value: string; label: string; hint: string }[] = [
  { value: "run-hot", label: "I run hot", hint: "breathable, light, vented pieces; skip heavy layers" },
  { value: "feel-cold", label: "I feel the cold", hint: "warm, insulating layers; merino or insulation" },
  { value: "rain", label: "Rain-proof", hint: "waterproof or water-repellent outer layer, taped seams" },
  { value: "dark", label: "Seen in the dark", hint: "reflective details for early or late sessions" },
  { value: "pockets", label: "Pockets for essentials", hint: "zip pockets for keys, phone, gels or balls" },
  { value: "packable", label: "Packs away small", hint: "layers that pack into their own pocket, for travel or changeable days" },
  { value: "sun", label: "Sun protection", hint: "UPF-rated fabric and coverage for long days outside" },
  { value: "coverage", label: "More coverage", hint: "longer cuts, full-length legs and sleeves, modest fits" },
  { value: "sensitive-skin", label: "Soft on sensitive skin", hint: "natural or soft fibres such as merino, organic cotton or Tencel; flat seams" },
  { value: "eco", label: "Recycled or natural fabrics", hint: "recycled, organic or natural materials" },
  { value: "easy-care", label: "Easy to wash", hint: "machine washable, quick-drying, odour-resistant" },
  { value: "after", label: "Wearable afterwards", hint: "pieces that work for the café, travel home or rest days" },
];

export const QUESTIONS: Question[] = [
  {
    id: "sport", title: "What are you kitting out for?", intro: "Pick the one you do most.",
    options: [
      { value: "running", label: "Road running" },
      { value: "trail", label: "Trail running" },
      { value: "tennis", label: "Tennis" },
      { value: "swimming", label: "Swimming" },
      { value: "cycling", label: "Cycling" },
      { value: "football", label: "Football" },
      { value: "gym", label: "Gym and training" },
      { value: "hiking", label: "Hiking and walking" },
    ],
  },
  {
    id: "conditions", title: "What's the weather usually like?", intro: "Where and when you'll wear it most.",
    options: [
      { value: "cold-wet", label: "Cold and wet", note: "Winter mornings, rain, wind" },
      { value: "mild", label: "Mild and changeable", note: "Spring and autumn" },
      { value: "warm", label: "Warm and sunny", note: "Summer days" },
      { value: "indoor", label: "Mostly indoors", note: "Gym, pool or court" },
    ],
  },
  {
    id: "level", title: "How would you describe yourself?", intro: "No wrong answers here.",
    options: [
      { value: "new", label: "Just getting started" },
      { value: "regular", label: "I train regularly" },
      { value: "racing", label: "I race or compete" },
    ],
  },
  {
    id: "goal", title: "Training for an event?", intro: "We'll match your kit to the day.",
    options: [
      ...[...events].sort((a, b) => a.date.localeCompare(b.date)).map((e) => ({ value: e.slug, label: e.name, note: e.city })),
      { value: "none", label: "No event, just training" },
    ],
  },
  {
    id: "budget", title: "What's your budget?", intro: "For the whole kit.",
    options: [
      { value: "150", label: "Up to £150" },
      { value: "300", label: "Up to £300" },
      { value: "any", label: "No limit" },
    ],
  },
  {
    id: "size", title: "What size do you usually wear?", intro: "So you can add the whole kit to your bag in one go.",
    options: [...SIZES.map((s) => ({ value: s, label: s })), { value: "unsure", label: "Not sure yet" }],
  },
  {
    id: "colours", title: "Which colours do you like?", intro: "Last required question. Next, you can add any extra needs.",
    options: [
      { value: "neutral", label: "Soft neutrals", note: "Sand, stone, cream" },
      { value: "dark", label: "Dark and classic", note: "Ink, umber" },
      { value: "colour", label: "A bit of colour", note: "Olive, sage, rose" },
      { value: "any", label: "Surprise me" },
    ],
  },
];

/** Colour names for each preference, best first. */
export const COLOUR_GROUPS: Record<string, string[]> = {
  neutral: ["Sand", "Stone", "Cream", "Mist"],
  dark: ["Ink", "Umber", "Stone"],
  colour: ["Olive", "Sage", "Rose", "Blush"],
  any: [],
};

/** Keeps only answers the quiz offers. Returns null if a required one is missing. */
export function checkAnswers(raw: unknown): Answers | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const needs = Array.isArray(r.needs) ? r.needs.map(String) : [];
  const out = {
    needs: NEEDS.filter((n) => needs.includes(n.value)).map((n) => n.value),
    notes: String(r.notes ?? "").trim().replace(/\s+/g, " ").slice(0, NOTES_MAX),
  } as Answers;
  for (const q of QUESTIONS) {
    const v = String(r[q.id] ?? "");
    if (!q.options.some((o) => o.value === v)) return null;
    out[q.id] = v;
  }
  return out;
}

/** The label for an answer, for prompts and summaries. */
export const answerLabel = (id: ChoiceKey, value: string) =>
  QUESTIONS.find((q) => q.id === id)?.options.find((o) => o.value === value)?.label ?? value;

export type KitPick = { slug: string; colour: string; reason: string };
export type KitResult = {
  title: string;
  summary: string;
  pieces: KitPick[];
  event: { slug: string; reason: string } | null;
  plan: { slug: string; reason: string } | null;
  tips: string[];
  /** How the kit meets their extra needs, and anything it couldn't cover. Empty when they added none. */
  needsNote: string;
  /** "ai" when Gemini built it; "guide" when the built-in rules did (Gemini busy or off). */
  source: "ai" | "guide";
  /** Why the built-in guide chose: Gemini was busy, or the site reached today's AI cap. */
  guideReason?: "busy" | "resting";
};
