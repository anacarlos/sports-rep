import type { MetadataRoute } from "next";
import { events, products, SITE } from "@/lib/catalog";
import { comparisons } from "@/lib/comparisons";
import { LEGAL_DOCS } from "@/lib/legal";
import { outfits } from "@/lib/outfits";
import { sportPages } from "@/lib/sportPages";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE.url}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/products`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE.url}/events`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE.url}/kit-finder`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE.url}/book`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE.url}/pricing`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE.url}/training`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE.url}/locations`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE.url}/volunteer`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE.url}/help`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE.url}/insights`, lastModified: now, changeFrequency: "daily", priority: 0.5 },
    { url: `${SITE.url}/style-guides`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE.url}/compare`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    ...[...sportPages.map((s) => `/sports/${s.slug}`), ...outfits.map((o) => `/style-guides/${o.slug}`), ...comparisons.map((c) => `/compare/${c.slug}`)]
      .map((path) => ({ url: `${SITE.url}${path}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...LEGAL_DOCS.map((d) => ({ url: `${SITE.url}${d.path}`, lastModified: now, changeFrequency: "yearly" as const, priority: 0.2 })),
    ...products.map((p) => ({ url: `${SITE.url}/products/${p.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...events.map((e) => ({ url: `${SITE.url}/events/${e.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
