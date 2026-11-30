// File-backed feedback store. Fine for a demo or a single server;
// swap for a database before running on serverless or multiple instances.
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

const FILE = path.join(process.cwd(), "data", "feedback.json");

async function readAll(): Promise<Feedback[]> {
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
