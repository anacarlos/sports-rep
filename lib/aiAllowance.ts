// Daily AI allowances, shared by the limits (lib/aiLimits.ts) and the Help Centre, so they always agree.
export type AiFeature = "chat" | "kit";

/** Allowances per feature. Signed-in "members" get more each day. */
export const AI_LIMITS: Record<AiFeature, { perMinute: number; visitorDay: number; memberDay: number }> = {
  chat: { perMinute: 8, visitorDay: 20, memberDay: 60 },
  kit: { perMinute: 3, visitorDay: 5, memberDay: 15 },
};
