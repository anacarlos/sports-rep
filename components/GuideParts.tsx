// Pieces shared by the outfit, comparison and sport pages.
import Link from "next/link";
import { getProduct, photoUrl, SITE, type Photo, type Product } from "@/lib/catalog";
import type { Comparison } from "@/lib/comparisons";
import { getEvent } from "@/lib/catalog";
import type { Outfit } from "@/lib/outfits";
import { JsonLd } from "./JsonLd";
import { Media } from "./Media";

/** The breadcrumb people see, and the same one for search engines. The last step is this page. */
export function Crumbs({ steps, path }: { steps: [string, string][]; path: [string, string] }) {
  const all = [...steps, path];
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: all.map(([name, href], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE.url}${href}` })),
      }} />
      <nav aria-label="Breadcrumb">
        <ol className="crumbs">
          {steps.map(([name, href]) => <li key={href}><Link href={href}>{name}</Link></li>)}
          <li aria-current="page">{path[0]}</li>
        </ol>
      </nav>
    </>
  );
}

/** Tells search engines this page is an article by Podium. */
export function ArticleLd({ title, description, path, photo }: { title: string; description: string; path: string; photo?: Photo }) {
  const org = { "@type": "Organization", name: SITE.name, url: SITE.url };
  return <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: title, description, mainEntityOfPage: `${SITE.url}${path}`, author: org, publisher: org, ...(photo && { image: photoUrl(photo, 1200) }) }} />;
}

export function Questions({ items, title = "Common questions" }: { items: [string, string][]; title?: string }) {
  return (
    <section className="guide-block">
      <h2 className="h-card">{title}</h2>
      <dl className="guide-qa">{items.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
    </section>
  );
}

const outfitPhoto = (o: Outfit) => (o.event && getEvent(o.event)) || getProduct(o.pieces[0][0]);

export function OutfitCard({ outfit: o, as: H = "h3" }: { outfit: Outfit; as?: "h2" | "h3" }) {
  const pic = outfitPhoto(o);
  return (
    <article className="card">
      <Media tone={pic?.tone ?? 0} photo={pic?.photo} credit className="landscape" ratio={4 / 3} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 400px" />
      <H className="card-title h-card"><Link href={`/style-guides/${o.slug}`}>{o.title}</Link></H>
      <p className="card-sub">{o.pieces.length} pieces, plus swaps for the weather</p>
    </article>
  );
}

export function CompareLinks({ items }: { items: Comparison[] }) {
  return (
    <ul className="compare-links">
      {items.map((c) => {
        const pair = [getProduct(c.a), getProduct(c.b)].filter((p): p is Product => !!p);
        return (
          <li key={c.slug}>
            <Link href={`/compare/${c.slug}`}>
              <span className="compare-thumbs" aria-hidden="true">{pair.map((p) => <Media key={p.slug} tone={p.tone} photo={p.photo} decorative ratio={1} sizes="64px" />)}</span>
              <span>{pair.map((p) => p.name).join(" vs ")}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
