// Fair use for the AI features, so no one person or bot can use up the free Gemini quota.
// Three layers, all counted in Supabase (see supabase/migrations/…_create_ai_usage.sql), so the
// limits hold across every copy of the site on Vercel:
//   1. a short per-minute limit, to stop rapid-fire scripts;
//   2. a daily allowance per person: more when signed in, counted by account rather than device;
//   3. a daily cap for the whole site, kept below Google's free quota, so one busy day can't
//      leave everyone else with "busy" errors. Set AI_DAILY_CAP in Vercel to change it.
// If Supabase can't be reached, a simpler in-memory limit takes over, so the site never breaks.
import "server-only";
import { createHash } from "node:crypto";
import { auth } from "@clerk/nextjs/server";
import { rateLimiter, visitorIp } from "./gemini";
import { checkSupabase, supabaseTable } from "./supabase";

import { AI_LIMITS, type AiFeature } from "./aiAllowance";

export { AI_LIMITS, type AiFeature };

/** Gemini requests allowed per day across the whole site (UTC day). */
export const aiDailyCap = () => {
  const n = Number(process.env.AI_DAILY_CAP);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1000;
};

const MINUTE = 60;
const DAY = 86_400;

/** Who's asking: their account if signed in, otherwise a hash of their address that changes daily. */
export async function aiVisitor(h: Headers) {
  const userId = await auth().then((a) => a.userId, () => null); // the proxy skips Clerk for crawlers
  if (userId) return { id: `u-${userId}`, member: true };
  const day = Math.floor(Date.now() / 1000 / DAY);
  const hash = createHash("sha256").update(`podium-ai:${day}:${visitorIp(h)}`).digest("hex").slice(0, 32);
  return { id: `v-${hash}`, member: false };
}

export type AiVisitor = Awaited<ReturnType<typeof aiVisitor>>;
export type Denied = "minute" | "day" | "site";

/** Counts one use against several counters, all or nothing. Returns 0 if allowed, or the full counter's position (from 1). */
async function take(buckets: string[], windows: number[], limits: number[]): Promise<number> {
  const db = supabaseTable("rpc/ai_take");
  if (!db) throw new Error("Supabase isn't set up");
  const res = await fetch(db.endpoint, {
    method: "POST",
    headers: { ...db.headers, "content-type": "application/json" },
    body: JSON.stringify({ p_buckets: buckets, p_windows: windows, p_limits: limits }),
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  await checkSupabase(res);
  return Number(await res.json());
}

// Back-up limits per server copy, only used if Supabase is down.
const backup: Record<AiFeature, (ip: string) => boolean> = {
  chat: rateLimiter(AI_LIMITS.chat.perMinute, AI_LIMITS.chat.visitorDay),
  kit: rateLimiter(AI_LIMITS.kit.perMinute, AI_LIMITS.kit.visitorDay),
};

/**
 * Checks and counts one use of an AI feature by this person: their per-minute and daily limits,
 * and (unless `siteCap` is false) the site-wide daily cap. Returns null when allowed.
 */
export async function takeAi(feature: AiFeature, who: AiVisitor, h: Headers, siteCap = true): Promise<Denied | null> {
  const l = AI_LIMITS[feature];
  const buckets = [`${feature}:minute:${who.id}`, `${feature}:day:${who.id}`];
  const windows = [MINUTE, DAY];
  const limits = [l.perMinute, who.member ? l.memberDay : l.visitorDay];
  if (siteCap) {
    buckets.push("ai:day:all");
    windows.push(DAY);
    limits.push(aiDailyCap());
  }
  try {
    const full = await take(buckets, windows, limits);
    return full === 0 ? null : (["minute", "day", "site"] as const)[full - 1];
  } catch (err) {
    console.error("AI limits: Supabase unavailable, using the back-up limit:", err instanceof Error ? err.message : err);
    return backup[feature](visitorIp(h)) ? "minute" : null;
  }
}

/** Counts one use against the site-wide cap only (for a Kit Finder request after its per-person check). */
export async function takeSiteCap(): Promise<boolean> {
  try {
    return (await take(["ai:day:all"], [DAY], [aiDailyCap()])) === 0;
  } catch {
    return true; // Supabase down: Google's own quota still protects us
  }
}

/** Notes a Kit Finder answer served from the day's saved kits, for the admin page (no limit). */
export async function noteCacheHit() {
  await take(["kitcache:day:all"], [DAY], [1_000_000]).catch(() => {});
}

/** What to tell someone who's reached a limit. Links are Markdown, for the chat window. */
export function limitMessage(feature: AiFeature, denied: Denied, member: boolean) {
  const l = AI_LIMITS[feature];
  const what = feature === "chat" ? "messages" : "kits";
  if (denied === "minute") return `You're going a little fast. Please wait a minute and try again.`;
  if (denied === "site") {
    return feature === "chat"
      ? "The assistant has had a very busy day and is resting until tomorrow. The [Help Centre](/help) has answers to most questions."
      : "Our AI stylist has had a very busy day, so our kit guide is choosing today.";
  }
  return member
    ? `You've used today's ${l.memberDay} ${what}. Your allowance resets overnight, so come back tomorrow.`
    : `You've used today's ${l.visitorDay} free ${what}. [Sign in](/sign-in) for ${l.memberDay} a day, or come back tomorrow.`;
}
