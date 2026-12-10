// Kits built from exactly the same answers are reused for a day: faster, and it saves Gemini quota.
// Only kits Gemini styled are saved; built-in-guide kits are quick to make again anyway.
import "server-only";
import { createHash } from "node:crypto";
import type { Answers, KitResult } from "./kitQuiz";
import { checkSupabase, supabaseTable } from "./supabase";

const DAY_MS = 86_400_000;

/** The same answers, written the same way, always give the same key. */
function keyFor(a: Answers) {
  const tidy = { ...a, needs: [...a.needs].sort(), notes: a.notes.toLowerCase().replace(/\s+/g, " ").trim() };
  const ordered = Object.fromEntries(Object.entries(tidy).sort(([x], [y]) => x.localeCompare(y)));
  return createHash("sha256").update(JSON.stringify(ordered)).digest("hex");
}

/** A kit made from these answers in the last day, if there is one. */
export async function cachedKit(a: Answers): Promise<KitResult | null> {
  const db = supabaseTable("ai_kit_cache");
  if (!db) return null;
  try {
    const since = new Date(Date.now() - DAY_MS).toISOString();
    const res = await fetch(`${db.endpoint}?answers_hash=eq.${keyFor(a)}&created_at=gte.${encodeURIComponent(since)}&select=kit&limit=1`, {
      headers: db.headers,
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    await checkSupabase(res);
    const rows = (await res.json()) as { kit: KitResult }[];
    return rows[0]?.kit?.pieces?.length ? rows[0].kit : null;
  } catch (err) {
    console.error("Kit cache: reading failed:", err instanceof Error ? err.message : err);
    return null;
  }
}

/** Saves a Gemini-styled kit for these answers (replacing an older one). */
export async function saveCachedKit(a: Answers, kit: KitResult) {
  const db = supabaseTable("ai_kit_cache");
  if (!db || kit.source !== "ai") return;
  try {
    const res = await fetch(`${db.endpoint}?on_conflict=answers_hash`, {
      method: "POST",
      headers: { ...db.headers, "content-type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ answers_hash: keyFor(a), kit, created_at: new Date().toISOString() }),
      signal: AbortSignal.timeout(4000),
    });
    await checkSupabase(res);
  } catch (err) {
    console.error("Kit cache: saving failed:", err instanceof Error ? err.message : err);
  }
}
