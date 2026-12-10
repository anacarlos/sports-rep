import type { Metadata } from "next";
import { KitFinder } from "@/components/KitFinder";
import { pageMeta } from "@/lib/seo";

// Building a kit can take a while when Gemini is busy (see lib/gemini.ts), so allow up to a minute.
export const maxDuration = 60;

export const metadata: Metadata = pageMeta({
  title: "Kit Finder: Your Sportswear Kit, Styled by AI",
  path: "/kit-finder",
  description: "Answer seven quick questions about your sport, weather, level and budget, and our AI stylist builds a running, tennis, swim, cycling or hiking kit from the Podium collection.",
});

export default function KitFinderPage() {
  return <KitFinder />;
}
