import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EventCard, ProductCard } from "@/components/Cards";
import { CompareLinks, Crumbs, OutfitCard, Questions } from "@/components/GuideParts";
import { events, getProduct, products, type Product } from "@/lib/catalog";
import { comparisons } from "@/lib/comparisons";
import { getOutfit, type Outfit } from "@/lib/outfits";
import { getRatings } from "@/lib/ratings";
import { pageMeta } from "@/lib/seo";
import { getSportPage, sportPages } from "@/lib/sportPages";
import { plansFor } from "@/lib/training";

type Params = Promise<{ slug: string }>;
export const dynamicParams = false;
export const generateStaticParams = () => sportPages.map((s) => ({ slug: s.slug }));

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const s = getSportPage((await params).slug);
  if (!s) notFound();
  return pageMeta({ title: s.title, description: s.description, path: `/sports/${s.slug}` });
}

export default async function SportPage({ params }: { params: Params }) {
  const s = getSportPage((await params).slug);
  if (!s) notFound();
  const ratings = await getRatings("product");
  const main = products.filter((p) => p.category === s.category);
  const also = s.also.map(getProduct).filter((p): p is Product => !!p);
  const days = events.filter((e) => s.sports.includes(e.sport)).sort((a, b) => a.date.localeCompare(b.date));
  const plans = s.plans ? plansFor(s.plans) : [];
  const guides = s.outfits.map(getOutfit).filter((o): o is Outfit => !!o);
  const compare = comparisons.filter((c) => main.some((p) => p.slug === c.a || p.slug === c.b));
  const path = `/sports/${s.slug}`;

  return (
    <section className="wrap" style={{ paddingTop: 28, paddingBottom: "clamp(72px, 9vw, 128px)" }}>
      <Crumbs steps={[["Style guides", "/style-guides"]]} path={[s.name, path]} />
      <div className="page-intro">
        <h1 className="display h-lead">{s.title}</h1>
        <p className="lede">{s.lede}</p>
      </div>
      <h2 className="sr-only">Pieces</h2>
      <div className="grid-products">
        {[...main, ...also].map((p, i) => <ProductCard key={p.slug} product={p} rating={ratings[p.slug]} priority={i < 4} />)}
      </div>
      <section className="guide-more">
        <h2 className="display h-section">What to wear</h2>
        <div className="grid-events">{guides.map((o) => <OutfitCard key={o.slug} outfit={o} />)}</div>
      </section>
      <div className="guide-body">
        <Questions items={s.choosing} title="How to choose" />
        {plans.length > 0 && (
          <section className="guide-block">
            <h2 className="h-card">Free {s.plans?.toLowerCase()} plans</h2>
            <dl className="info-list guide-swaps">
              {plans.map((p) => <div key={p.slug}><dt><Link href={`/training?sport=${p.sport}#${p.slug}`}>{p.name}</Link></dt><dd>{p.goal} {p.weeks} weeks.</dd></div>)}
            </dl>
          </section>
        )}
      </div>
      {days.length > 0 && (
        <section className="guide-more">
          <h2 className="display h-section">{days.length > 1 ? "Events" : "An event"} to aim for</h2>
          <div className="grid-events">{days.map((e) => <EventCard key={e.slug} event={e} />)}</div>
        </section>
      )}
      {compare.length > 0 && <section className="guide-more"><h2 className="h-card">Can&rsquo;t decide between two?</h2><CompareLinks items={compare} /></section>}
      <nav aria-label="Other sports" className="guide-chips guide-more">
        {sportPages.filter((x) => x !== s).map((x) => <Link key={x.slug} href={`/sports/${x.slug}`} className="pill">{x.name}</Link>)}
      </nav>
    </section>
  );
}
