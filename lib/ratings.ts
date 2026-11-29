import { getAllFeedback, summarise, type Feedback, type TargetType } from "./feedback";

export type RatingMap = Record<string, { average: number; count: number }>;

export function ratingsFrom(all: Feedback[], type: TargetType): RatingMap {
  const groups = new Map<string, Feedback[]>();
  for (const f of all) {
    if (f.targetType !== type) continue;
    groups.set(f.targetSlug, [...(groups.get(f.targetSlug) ?? []), f]);
  }
  return Object.fromEntries([...groups].map(([slug, list]) => [slug, summarise(list)]));
}

export async function getRatings(type: TargetType) {
  return ratingsFrom(await getAllFeedback(), type);
}

export const NO_RATING = { average: 0, count: 0 };
