import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AskStrip } from "@/components/AskPodium";
import { EventCard } from "@/components/Cards";
import { ArticleLd, CompareLinks, Crumbs, OutfitCard, Questions } from "@/components/GuideParts";
import { Media } from "@/components/Media";
import { getEvent, getProduct, money, type Product } from "@/lib/catalog";
import { comparisons } from "@/lib/comparisons";
import { getOutfit, outfits } from "@/lib/outfits";
import { pageMeta } from "@/lib/seo";
import { plans } from "@/lib/training";

type Params = Promise<{ slug: string }>;
export const dynamicParams = false;
export const generateStaticParams = () => outfits.map((o) => ({ slug: o.slug }));

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const o = getOutfit((await params).slug);
  if (!o) notFound();
  return pageMeta({ title: o.title, description: o.description, path: `/style-guides/${o.slug}` });
}

export default async function OutfitPage({ params }: { params: Params }) {
  const o = getOutfit((await params).slug);
  if (!o) notFound();
  const pieces = o.pieces.map(([slug, why]) => ({ p: getProduct(slug), why })).filter((x): x is { p: Product; why: string } => !!x.p);
  const total = pieces.reduce((n, x) => n + x.p.price, 0);
  const event = o.event ? getEvent(o.event) : undefined;
  const plan = plans.find((p) => p.slug === o.plan);
  const slugs = pieces.map((x) => x.p.slug);
  const compare = comparisons.filter((c) => slugs.includes(c.a) && slugs.includes(c.b));
  // The next guides in the list, so every guide is linked from others.
  const at = outfits.indexOf(o);
  const more = [1, 2, 3].map((n) => outfits[(at + n) % outfits.length]);
  const path = `/style-guides/${o.slug}`;

  return (
    <section className="wrap" style={{ paddingTop: 28, paddingBottom: "clamp(72px, 9vw, 128px)" }}>
      <ArticleLd title={o.title} description={o.description} path={path} photo={event?.photo ?? pieces[0]?.p.photo} />
      <Crumbs steps={[["Style guides", "/style-guides"]]} path={[o.name, path]} />
      <div className="page-intro">
        <h1 className="display h-lead">{o.title}</h1>
        <p className="lede guide-answer">{o.answer}</p>
      </div>

      <h2 className="h-card">The outfit</h2>
      <ol className="outfit">
        {pieces.map(({ p, why }) => (
          <li key={p.slug}>
            <Media tone={p.tone} photo={p.photo} credit ratio={4 / 5} sizes="(max-width: 700px) 100vw, 300px" />
            <h3><Link href={`/products/${p.slug}`}>{p.name}</Link> <span className="muted">{money(p.price)}</span></h3>
            <p>{why}</p>
          </li>
        ))}
      </ol>
      <p className="muted outfit-total">All {pieces.length} pieces: {money(total)}. You may not need every one, so start with what you don&rsquo;t already have.</p>

      <div className="guide-body">
        <section className="guide-block">
          <h2 className="h-card">What to change</h2>
          <dl className="info-list guide-swaps">{o.swaps.map(([when, what]) => <div key={when}><dt>{when}</dt><dd>{what}</dd></div>)}</dl>
        </section>
        <section className="guide-block">
          <h2 className="h-card">What else to bring</h2>
          <p className="muted">We don&rsquo;t sell these, but you&rsquo;ll want them.</p>
          <ul className="features">{o.bring.map((b) => <li key={b}>{b}</li>)}</ul>
        </section>
        <section className="guide-block">
          <h2 className="h-card">Before you go</h2>
          <ul className="features">{o.tips.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>
        <Questions items={o.faqs} />
      </div>

      {(event || plan) && (
        <section className="guide-more">
          <h2 className="display h-section">Somewhere to wear it</h2>
          <div className="grid-events">
            {event && <EventCard event={event} />}
            {plan && (
              <div className="guide-plan">
                <p className="eyebrow">Free training plan</p>
                <h3 className="h-card">{plan.name}</h3>
                <p>{plan.goal} {plan.weeks} weeks, {plan.perWeek} a week.</p>
                <Link href={`/training?sport=${plan.sport}#${plan.slug}`} className="btn btn-line">See the plan</Link>
              </div>
            )}
          </div>
        </section>
      )}
      {compare.length > 0 && <section className="guide-more"><h2 className="h-card">Can&rsquo;t decide between two?</h2><CompareLinks items={compare} /></section>}
      <section className="guide-more">
        <h2 className="display h-section">More style guides</h2>
        <div className="grid-events">{more.map((m) => <OutfitCard key={m.slug} outfit={m} />)}</div>
      </section>
      <AskStrip title="Not sure about something?" text="Ask Podium about sizes, weather or what to swap." draft={`What to wear, ${o.name.toLowerCase()}: `} />
    </section>
  );
}
