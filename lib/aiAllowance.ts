// Daily AI allowances, shared by the limits (lib/aiLimits.ts) and the Help Centre, so they always agree.
export type AiFeature = "chat" | "kit";

/**
 * Allowances per feature. The chat depends on the person's plan (visitors who aren't signed in count
 * as free); the Kit Finder gives signed-in "members" more each day.
 */
export const AI_LIMITS = {
  chat: { perMinute: 8, freeDay: 1, proDay: 5 },
  kit: { perMinute: 3, visitorDay: 5, memberDay: 15 },
};

/** What the chat window and Account settings show: the person's plan, daily limit and what's left (null if unknown). */
export type ChatAllowance = { tier: "free" | "pro"; limit: number; left: number | null };

/** "1 question" or "5 questions". */
export const questions = (n: number) => `${n} question${n === 1 ? "" : "s"}`;
