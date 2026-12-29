import type { MetadataRoute } from "next";
import { SITE } from "@/lib/catalog";
import { getAllFeedback, type Feedback } from "@/lib/feedback";
import dates from "@/lib/sitemap-dates.json";

/**
 * Every page Google should list, with the day it last really changed.
 * The list and dates come from lib/sitemap-dates.json, which scripts/sitemap-dates.mjs updates before each build.
 * There's no priority or changefreq because Google ignores both.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Reviews are part of a product or event page (and of the home and Insights pages), so a new one counts as an update.
  const reviews = await getAllFeedback().catch((err): Feedback[] => { console.error("Sitemap: loading reviews failed:", err); return []; });
  const reviewed: Record<string, string> = {};
  const note = (path: string, day: string) => { if (day > (reviewed[path] ?? "")) reviewed[path] = day; };
  for (const r of reviews) {
    const day = r.createdAt.slice(0, 10);
    for (const path of [`/${r.targetType}s/${r.targetSlug}`, "/", "/insights"]) note(path, day);
  }

  return Object.entries(dates).map(([path, { updated }]) => ({
    url: `${SITE.url}${path}`,
    lastModified: (reviewed[path] ?? "") > updated ? reviewed[path] : updated,
  }));
}
