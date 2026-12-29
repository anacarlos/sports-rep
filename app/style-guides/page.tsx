import type { Metadata } from "next";
import Link from "next/link";
import { CompareLinks, OutfitCard } from "@/components/GuideParts";
import { comparisons } from "@/lib/comparisons";
import { outfits } from "@/lib/outfits";
import { pageMeta } from "@/lib/seo";
import { sportPages } from "@/lib/sportPages";

export const metadata: Metadata = pageMeta({
  title: "Style Guides: What to Wear for Every Sport", path: "/style-guides",
  description: "What to wear for running, tennis, swimming, cycling, the gym and more, in any weather. Plus side-by-side comparisons of Podium pieces.",
});

export default function StyleGuidesPage() {
  return (
    <section className="wrap page-top">
      <div className="page-intro">
        <p className="eyebrow">Style guides</p>
        <h1 className="display h-page">What to wear</h1>
        <p className="lede">A full outfit for the day you have in mind, why each piece is there, and what to change when the weather does.</p>
      </div>
      <nav aria-label="Sports" className="guide-chips">
        {sportPages.map((s) => <Link key={s.slug} href={`/sports/${s.slug}`} className="pill">{s.name}</Link>)}
      </nav>
      <div className="grid-events">{outfits.map((o) => <OutfitCard key={o.slug} outfit={o} as="h2" />)}</div>
      <section id="compare" className="guide-more">
        <h2 className="display h-section">Can&rsquo;t decide between two?</h2>
        <CompareLinks items={comparisons} />
        <p className="guide-back"><Link href="/compare">All comparisons →</Link></p>
      </section>
      <div className="ask-strip">
        <div><h2 className="h-card">Not here?</h2><p className="muted">Answer seven quick questions and get an outfit picked for you.</p></div>
        <Link href="/kit-finder" className="btn btn-line">Try the Kit Finder</Link>
      </div>
    </section>
  );
}
