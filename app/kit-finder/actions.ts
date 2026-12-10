"use server";

import { headers } from "next/headers";
import { rateLimiter, visitorIp } from "@/lib/gemini";
import { buildKit } from "@/lib/kitFinder";
import { checkAnswers, type KitResult } from "@/lib/kitQuiz";

// Fair use: up to 5 kits a minute and 30 a day per visitor.
const tooMany = rateLimiter(5, 30);

export type KitResponse = { ok: true; kit: KitResult } | { ok: false; error: string };

export async function recommendKit(answers: unknown): Promise<KitResponse> {
  const a = checkAnswers(answers);
  if (!a) return { ok: false, error: "Some answers were missing. Please go through the quiz again." };
  if (tooMany(visitorIp(await headers()))) return { ok: false, error: "You've built a few kits in a row. Please wait a minute and try again." };
  try {
    return { ok: true, kit: await buildKit(a) };
  } catch (err) {
    console.error("Kit Finder failed:", err);
    return { ok: false, error: "Sorry, your kit couldn't be built just now. Please try again." };
  }
}
