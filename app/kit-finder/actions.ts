"use server";

import { headers } from "next/headers";
import { aiVisitor, limitMessage, noteCacheHit, takeAi, takeSiteCap } from "@/lib/aiLimits";
import { isBot } from "@/lib/bots";
import { cachedKit, saveCachedKit } from "@/lib/kitCache";
import { buildKit } from "@/lib/kitFinder";
import { checkAnswers, type KitResult } from "@/lib/kitQuiz";

export type KitResponse = { ok: true; kit: KitResult } | { ok: false; error: string; signIn?: boolean };

export async function recommendKit(answers: unknown): Promise<KitResponse> {
  const h = await headers();
  if (isBot(h.get("user-agent"))) return { ok: false, error: "The Kit Finder is for people, not bots." };
  const a = checkAnswers(answers);
  if (!a) return { ok: false, error: "Some answers were missing. Please go through the quiz again." };

  // Fair use (see lib/aiLimits.ts). Each kit counts towards this person's allowance first.
  const who = await aiVisitor(h);
  const denied = await takeAi("kit", who, h, false);
  if (denied) return { ok: false, error: limitMessage("kit", denied, who.member).replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"), signIn: denied === "day" && !who.member };

  try {
    // Same answers as someone earlier today? Reuse that kit: no Gemini request needed.
    const saved = await cachedKit(a);
    if (saved) {
      await noteCacheHit();
      return { ok: true, kit: saved };
    }
    // Then the site-wide daily cap. If it's reached, the built-in kit guide chooses instead.
    const kit = await buildKit(a, await takeSiteCap());
    await saveCachedKit(a, kit);
    return { ok: true, kit };
  } catch (err) {
    console.error("Kit Finder failed:", err);
    return { ok: false, error: "Sorry, your kit couldn't be built just now. Please try again." };
  }
}
