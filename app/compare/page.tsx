import type { Metadata } from "next";
import Link from "next/link";
import { Crumbs } from "@/components/GuideParts";
import { Media } from "@/components/Media";
import { getProduct, money, type Product } from "@/lib/catalog";
import { comparisons } from "@/lib/comparisons";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Compare Sportswear Side by Side", path: "/compare",
  description: "Can't choose between two Podium pieces? See them side by side on warmth, rain, fit, fabric and price, with a quick answer on which one to pick.",
});

// The listing page for every comparison in lib/comparisons.ts. New ones appear here by themselves.
export default function CompareIndexPage() {
  return (
    <section className="wrap page-top">
      <Crumbs steps={[["Style guides", "/style-guides"]]} path={["Compare", "/compare"]} />
      <div className="page-intro">
        <h1 className="display h-page">This one or that one?</h1>
        <p className="lede">Two pieces, side by side, with a quick answer on which to choose.</p>
      </div>
      <div className="grid-events">
        {comparisons.map((c) => {
          const pair = [getProduct(c.a), getProduct(c.b)].filter((p): p is Product => !!p);
          return (
            <article key={c.slug} className="card">
              <div className="compare-photos">
                {pair.map((p) => <Media key={p.slug} tone={p.tone} photo={p.photo} credit className="portrait" ratio={4 / 5} sizes="(max-width: 700px) 50vw, (max-width: 1100px) 25vw, 200px" />)}
              </div>
              <h2 className="card-title h-card"><Link href={`/compare/${c.slug}`}>{pair.map((p) => p.name).join(" vs ")}</Link></h2>
              <p className="card-sub">{pair.map((p) => money(p.price)).join(" or ")}</p>
              <p className="compare-answer">{c.answer.split(". ")[0].replace(/\.$/, "")}.</p>
            </article>
          );
        })}
      </div>
      <div className="ask-strip">
        <div><h2 className="h-card">Want a whole outfit?</h2><p className="muted">The style guides show what to wear for races, matches, the gym and any weather.</p></div>
        <Link href="/style-guides" className="btn btn-line">See the style guides</Link>
      </div>
    </section>
  );
}
