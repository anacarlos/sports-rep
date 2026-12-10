// Today's AI usage, for the admin page. Reads the fair-use counters (see lib/aiLimits.ts).
import "server-only";
import { aiDailyCap } from "./aiLimits";
import { checkSupabase, supabaseTable } from "./supabase";

export type AiUsage = {
  /** Gemini requests today, across the whole site, and the cap. */
  geminiToday: number;
  cap: number;
  chatMessages: number;
  chatPeople: number;
  kits: number;
  kitPeople: number;
  /** Kit Finder answers reused from earlier today, with no Gemini request. */
  kitsReused: number;
  /** Requests turned away, by reason. */
  denied: { perMinute: number; perDay: number; siteCap: number };
  /** When today's counters started (UTC midnight). */
  since: string;
};

export async function aiUsageToday(): Promise<AiUsage> {
  const db = supabaseTable("ai_usage");
  if (!db) throw new Error("Supabase isn't set up");
  const since = new Date(Math.floor(Date.now() / 86_400_000) * 86_400_000).toISOString();
  const res = await fetch(`${db.endpoint}?window_start=eq.${encodeURIComponent(since)}&select=bucket,hits&limit=20000`, {
    headers: db.headers,
    cache: "no-store",
  });
  await checkSupabase(res);
  const rows = (await res.json()) as { bucket: string; hits: number }[];

  const hits = (bucket: string) => rows.find((r) => r.bucket === bucket)?.hits ?? 0;
  const perPerson = (feature: string) => rows.filter((r) => r.bucket.startsWith(`${feature}:day:`) && r.hits > 0);
  const chat = perPerson("chat");
  const kit = perPerson("kit");

  return {
    geminiToday: hits("ai:day:all"),
    cap: aiDailyCap(),
    chatMessages: chat.reduce((n, r) => n + r.hits, 0),
    chatPeople: chat.length,
    kits: kit.reduce((n, r) => n + r.hits, 0),
    kitPeople: kit.length,
    kitsReused: hits("kitcache:day:all"),
    denied: {
      perMinute: hits("denied:chat:minute") + hits("denied:kit:minute"),
      perDay: hits("denied:chat:day") + hits("denied:kit:day"),
      siteCap: hits("denied:ai:day"),
    },
    since,
  };
}
