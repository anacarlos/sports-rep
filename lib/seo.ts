// Page titles and descriptions for search engines and link previews.
import type { Metadata } from "next";
import { SITE } from "./catalog";

/** Google shows about this many characters of a description. */
export const DESCRIPTION_MAX = 160;

/** Shortens text to fit, ending on a whole word. */
export function clampText(text: string, max = DESCRIPTION_MAX) {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max * 0.6)).replace(/[\s,.;:·–-]+$/, "")}…`;
}

/** Joins sentences up to the length limit, shortening the last one that only partly fits. */
export function fitDescription(parts: string[], max = DESCRIPTION_MAX) {
  let out = "";
  for (const p of parts.map((s) => s.trim()).filter(Boolean)) {
    const next = out ? `${out} ${p}` : p;
    if (next.length <= max) { out = next; continue; }
    const room = max - out.length - 1;
    // Only add a shortened sentence when there's room for a useful part of it.
    if (!out) return clampText(p, max);
    return room >= 50 ? `${out} ${clampText(p, room)}` : out;
  }
  return out;
}

type PageMeta = {
  /** Shown as "<title> | Podium". */
  title: string;
  description: string;
  /** The page's own address, such as "/events". Leave out for pages search engines shouldn't list. */
  path?: string;
  /** False for private pages (account, admin and so on). */
  index?: boolean;
  /** Use the title as it is, without " | Podium" (for the home page). */
  absolute?: boolean;
};

/** Title, description, canonical address and link-preview details for a page. */
export function pageMeta({ title, description, path, index = true, absolute = false }: PageMeta): Metadata {
  const full = absolute ? title : `${title} | ${SITE.name}`;
  const desc = clampText(description);
  return {
    title: absolute ? { absolute: title } : title,
    description: desc,
    ...(path && { alternates: { canonical: path } }),
    openGraph: { type: "website", siteName: SITE.name, locale: "en_GB", title: full, description: desc, ...(path && { url: path }) },
    twitter: { card: "summary_large_image", title: full, description: desc },
    ...(!index && { robots: { index: false, follow: false } }),
  };
}
