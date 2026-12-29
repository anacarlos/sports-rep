import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AskStrip } from "@/components/AskPodium";
import { ProductCard } from "@/components/Cards";
import { ArticleLd, CompareLinks, Crumbs, OutfitCard, Questions } from "@/components/GuideParts";
import { getProduct, money } from "@/lib/catalog";
import { comparisons, getComparison } from "@/lib/comparisons";
import { pieceInfo } from "@/lib/guides";
import { outfits } from "@/lib/outfits";
import { getRatings } from "@/lib/ratings";
import { pageMeta } from "@/lib/seo";

type Params = Promise<{ slug: string }>;
export const dynamicParams = false;
export const generateStaticParams = () => comparisons.map((c) => ({ slug: c.slug }));

function load(slug: string) {
  const c = getComparison(slug);
  const a = c && getProduct(c.a);
  const b = c && getProduct(c.b);
  if (!c || !a || !b) notFound();
  return { c, a, b, title: `${a.name} vs ${b.name}` };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { c, title } = load((await params).slug);
  return pageMeta({ title, description: c.description, path: `/compare/${c.slug}` });
}

export default async function ComparePage({ params }: { params: Params }) {
  const { c, a, b, title } = load((await params).slug);
  const ratings = await getRatings("product");
  const stars = (slug: string) => (ratings[slug]?.count ? `${ratings[slug].average.toFixed(1)} out of 5 (${ratings[slug].count})` : "No reviews yet");
  const [ia, ib] = [pieceInfo(a.slug), pieceInfo(b.slug)];
  const rows: [string, string, string][] = [
    ["Price", money(a.price), money(b.price)],
    ...c.rows,
    ["Fabric", a.features[0], b.features[0]],
    ...(ia && ib ? [["Fit", ia.fit, ib.fit], ["Care", ia.care.join(". "), ib.care.join(". ")]] as [string, string, string][] : []),
    ["Colours", a.colours.join(", "), b.colours.join(", ")],
    ["Reviews", stars(a.slug), stars(b.slug)],
  ];
  const wear = outfits.filter((o) => o.pieces.some(([s]) => s === a.slug || s === b.slug))
    .sort((x, y) => both(y) - both(x)).slice(0, 3);
  function both(o: (typeof outfits)[number]) { return o.pieces.filter(([s]) => s === a.slug || s === b.slug).length; }
  const others = comparisons.filter((x) => x !== c && [x.a, x.b].some((s) => s === a.slug || s === b.slug));
  const path = `/compare/${c.slug}`;

  return (
    <section className="wrap" style={{ paddingTop: 28, paddingBottom: "clamp(72px, 9vw, 128px)" }}>
      <ArticleLd title={title} description={c.description} path={path} photo={a.photo} />
      <Crumbs steps={[["Style guides", "/style-guides"], ["Compare", "/compare"]]} path={[title, path]} />
      <div className="page-intro">
        <h1 className="display h-lead">{title}</h1>
        <p className="lede guide-answer">{c.answer}</p>
      </div>
      <div className="compare-pair">
        {([[a, c.chooseA], [b, c.chooseB]] as const).map(([p, why]) => (
          <div key={p.slug}>
            <ProductCard product={p} rating={ratings[p.slug]} as="h2" priority />
            <p className="compare-if">Choose it if:</p>
            <ul className="features">{why.map((w) => <li key={w}>{w}</li>)}</ul>
          </div>
        ))}
      </div>
      <div className="guide-body">
        <section className="guide-block guide-wide">
          <h2 className="h-card">Side by side</h2>
          <div className="legal-table compare-table" role="region" aria-label="Side by side" tabIndex={0}>
            <table>
              <thead><tr><td /><th scope="col">{a.name}</th><th scope="col">{b.name}</th></tr></thead>
              <tbody>{rows.map(([k, x, y]) => <tr key={k}><th scope="row">{k}</th><td>{x}</td><td>{y}</td></tr>)}</tbody>
            </table>
          </div>
        </section>
        <section className="guide-block"><h2 className="h-card">Do you need both?</h2><p>{c.both}</p></section>
        <Questions items={c.faqs} />
      </div>
      <section className="guide-more">
        <h2 className="display h-section">See them in an outfit</h2>
        <div className="grid-events">{wear.map((o) => <OutfitCard key={o.slug} outfit={o} />)}</div>
      </section>
      {others.length > 0 && <section className="guide-more"><h2 className="h-card">More comparisons</h2><CompareLinks items={others} /></section>}
      <p className="guide-back"><Link href="/compare">All comparisons →</Link></p>
      <AskStrip title="Still deciding?" text="Tell Ask Podium what you’ll use it for." draft={`${title}. I'll use it for: `} />
    </section>
  );
}
