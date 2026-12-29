// Fair use for the AI features, so no one person or bot can use up the free Gemini quota.
// Three layers, all counted in Supabase (see supabase/migrations/…_create_ai_usage.sql), so the
// limits hold across every copy of the site on Vercel:
//   1. a short per-minute limit, to stop rapid-fire scripts;
//   2. a daily allowance per person: the chat depends on their plan (free or pro),
//      the Kit Finder on being signed in. Accounts are counted by account rather than device;
//   3. a daily cap for the whole site, kept below Google's free quota, so one busy day can't
//      leave everyone else with "busy" errors. Set AI_DAILY_CAP in Vercel to change it.
// If Supabase can't be reached, a simpler in-memory limit takes over, so the site never breaks.
import "server-only";
import { createHash } from "node:crypto";
import { auth } from "@clerk/nextjs/server";
import { rateLimiter, visitorIp } from "./gemini";
import { getTier } from "./profiles";
import { checkSupabase, supabaseTable } from "./supabase";
import type { Tier } from "./tiers";

import { AI_LIMITS, questions, type AiFeature, type ChatAllowance } from "./aiAllowance";

export { AI_LIMITS, type AiFeature };

/** Gemini requests allowed per day across the whole site (UTC day). */
export const aiDailyCap = () => {
  const n = Number(process.env.AI_DAILY_CAP);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1000;
};

const MINUTE = 60;
const DAY = 86_400;

/** Who's asking: their account and plan if signed in, otherwise a hash of their address that changes daily. */
export async function aiVisitor(h: Headers): Promise<{ id: string; member: boolean; tier: Tier }> {
  const userId = await auth().then((a) => a.userId, () => null); // the proxy skips Clerk for crawlers
  if (userId) return { id: `u-${userId}`, member: true, tier: await getTier(userId) };
  const day = Math.floor(Date.now() / 1000 / DAY);
  const hash = createHash("sha256").update(`podium-ai:${day}:${visitorIp(h)}`).digest("hex").slice(0, 32);
  return { id: `v-${hash}`, member: false, tier: "free" };
}

export type AiVisitor = Awaited<ReturnType<typeof aiVisitor>>;
export type Denied = "minute" | "day" | "site";

/** How many times a day this person may use a feature. */
function dailyLimit(feature: AiFeature, who: AiVisitor) {
  if (feature === "chat") return who.tier === "pro" ? AI_LIMITS.chat.proDay : AI_LIMITS.chat.freeDay;
  return who.member ? AI_LIMITS.kit.memberDay : AI_LIMITS.kit.visitorDay;
}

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
  chat: rateLimiter(AI_LIMITS.chat.perMinute, AI_LIMITS.chat.freeDay), // plans can't be looked up either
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
  const limits = [l.perMinute, dailyLimit(feature, who)];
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
    return backup[feature](visitorIp(h)) ? (feature === "chat" ? "day" : "minute") : null;
  }
}

/** How many chat questions this person has left today. Only reads the counter; takeAi still decides. */
export async function chatAllowance(who: Pick<AiVisitor, "id" | "tier">): Promise<ChatAllowance> {
  const limit = who.tier === "pro" ? AI_LIMITS.chat.proDay : AI_LIMITS.chat.freeDay;
  try {
    const db = supabaseTable("ai_usage");
    if (!db) throw new Error("Supabase isn't set up");
    const today = new Date(Math.floor(Date.now() / 1000 / DAY) * DAY * 1000).toISOString();
    const res = await fetch(`${db.endpoint}?bucket=eq.${encodeURIComponent(`chat:day:${who.id}`)}&window_start=eq.${encodeURIComponent(today)}&select=hits`, {
      headers: db.headers,
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    await checkSupabase(res);
    const [row] = (await res.json()) as { hits: number }[];
    return { tier: who.tier, limit, left: Math.max(0, limit - (row?.hits ?? 0)) };
  } catch (err) {
    console.error("AI limits: reading the chat allowance failed:", err instanceof Error ? err.message : err);
    return { tier: who.tier, limit, left: null };
  }
}

/** Gives back today's chat question when the assistant couldn't answer it. */
export async function giveBackChat(who: AiVisitor) {
  try {
    const db = supabaseTable("rpc/ai_give_back");
    if (!db) return;
    await checkSupabase(await fetch(db.endpoint, {
      method: "POST",
      headers: { ...db.headers, "content-type": "application/json" },
      body: JSON.stringify({ p_bucket: `chat:day:${who.id}` }),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    }));
  } catch (err) {
    console.error("AI limits: giving back a question failed:", err instanceof Error ? err.message : err);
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
export function limitMessage(feature: AiFeature, denied: Denied, who: AiVisitor) {
  if (denied === "minute") return `You're going a little fast. Please wait a minute and try again.`;
  if (denied === "site") {
    return feature === "chat"
      ? "The assistant has had a very busy day and is resting until tomorrow. The [Help Centre](/help) has answers to most questions."
      : "Our AI stylist has had a very busy day, so our kit guide is choosing today.";
  }
  if (feature === "chat") {
    const { freeDay, proDay } = AI_LIMITS.chat;
    return who.tier === "pro"
      ? `You've used today's ${questions(proDay)}. You'll have ${proDay} more tomorrow.`
      : `You've used today's free ${freeDay === 1 ? "question" : questions(freeDay)}. Come back tomorrow, or see [Podium Pro](/pricing) for ${proDay} a day.`;
  }
  const { visitorDay, memberDay } = AI_LIMITS.kit;
  return who.member
    ? `You've used today's ${memberDay} kits. Your allowance resets overnight, so come back tomorrow.`
    : `You've used today's ${visitorDay} free kits. [Sign in](/sign-in) for ${memberDay} a day, or come back tomorrow.`;
}
