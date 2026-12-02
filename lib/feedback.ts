// Reviews live in Supabase (table in supabase/reviews.sql). Until SUPABASE_URL and
// SUPABASE_SECRET_KEY are set, they come from data/feedback.json, which can't be
// written to on Vercel.
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";

export type TargetType = "product" | "event";

export type Feedback = {
  id: string;
  targetType: TargetType;
  targetSlug: string;
  name: string;
  rating: number; // 1–5
  body: string;
  /** How a piece fits, for product reviews only. */
  fit?: "small" | "true" | "large";
  createdAt: string; // ISO timestamp
};

/** Cache tag for the reviews read from Supabase. */
export const REVIEWS_TAG = "reviews";

type Row = {
  id: string; target_type: TargetType; target_slug: string; name: string;
  rating: number; body: string; fit: Feedback["fit"] | null; created_at: string;
};

function supabase() {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
  const key = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!url && !key) return null;
  if (!url || !key) throw new Error("Set both SUPABASE_URL and SUPABASE_SECRET_KEY, or neither.");
  return {
    endpoint: `${url}/rest/v1/reviews`,
    // New secret keys go in `apikey` only; the older service_role key is a JWT and needs both.
    headers: { apikey: key, ...(key.startsWith("eyJ") && { Authorization: `Bearer ${key}` }) } as Record<string, string>,
  };
}

async function check(res: Response) {
  if (!res.ok) throw new Error(`Supabase reviews request failed (${res.status}): ${await res.text()}`);
  return res;
}

const fromRow = (r: Row): Feedback => ({
  id: r.id, targetType: r.target_type, targetSlug: r.target_slug, name: r.name, rating: r.rating, body: r.body,
  ...(r.fit && { fit: r.fit }), createdAt: new Date(r.created_at).toISOString(),
});

const PAGE = 1000; // Supabase returns at most 1,000 rows per request by default.

async function readSupabase(db: NonNullable<ReturnType<typeof supabase>>): Promise<Feedback[]> {
  const rows: Row[] = [];
  for (;;) {
    const res = await check(await fetch(`${db.endpoint}?select=*&order=created_at.desc,id&limit=${PAGE}&offset=${rows.length}`, {
      headers: db.headers,
      // Pages stay pre-built. New reviews clear this at once; dashboard edits show within 5 minutes.
      next: { tags: [REVIEWS_TAG], revalidate: 300 },
    }));
    const page = (await res.json()) as Row[];
    rows.push(...page);
    if (page.length < PAGE) return rows.map(fromRow);
  }
}

const FILE = path.join(process.cwd(), "data", "feedback.json");

async function readAll(): Promise<Feedback[]> {
  const db = supabase();
  if (db) return readSupabase(db);
  try {
    const raw = await fs.readFile(FILE, "utf8");
    return JSON.parse(raw) as Feedback[];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
}

// Serialise writes so two submissions at once can't overwrite each other.
let queue: Promise<unknown> = Promise.resolve();

export async function addFeedback(input: Omit<Feedback, "id" | "createdAt">): Promise<Feedback> {
  const entry: Feedback = { ...input, id: randomUUID(), createdAt: new Date().toISOString() };
  const db = supabase();
  if (db) {
    const row: Row = {
      id: entry.id, target_type: entry.targetType, target_slug: entry.targetSlug, name: entry.name,
      rating: entry.rating, body: entry.body, fit: entry.fit ?? null, created_at: entry.createdAt,
    };
    await check(await fetch(db.endpoint, {
      method: "POST", cache: "no-store",
      headers: { ...db.headers, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(row),
    }));
    return entry;
  }
  const run = queue.then(async () => {
    const all = await readAll();
    all.push(entry);
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    const tmp = FILE + ".tmp";
    await fs.writeFile(tmp, JSON.stringify(all, null, 2), "utf8");
    await fs.rename(tmp, FILE);
  });
  queue = run.catch(() => undefined);
  await run;
  return entry;
}

export async function getAllFeedback(): Promise<Feedback[]> {
  const all = await readAll();
  return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getFeedbackFor(targetType: TargetType, targetSlug: string) {
  const all = await getAllFeedback();
  return all.filter((f) => f.targetType === targetType && f.targetSlug === targetSlug);
}

export function summarise(list: Feedback[]) {
  const count = list.length;
  const average = count ? list.reduce((sum, f) => sum + f.rating, 0) / count : 0;
  return { count, average };
}
