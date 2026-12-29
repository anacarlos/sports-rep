// Podium's plans. A person's plan is the `tier` column on their Supabase profile (separate from `role`).
// The chat limits, pricing page and Help Centre all read from here and lib/aiAllowance.ts, so they always agree.
export type Tier = "free" | "pro";

export const TIER_LABEL: Record<Tier, string> = { free: "Free", pro: "Pro" };
export const isTier = (t: unknown): t is Tier => t === "free" || t === "pro";

/** Monthly price of Pro, in pounds. Change it here; Stripe gets a matching price by itself. People already subscribed keep theirs. */
export const PRO_PRICE = 5;
