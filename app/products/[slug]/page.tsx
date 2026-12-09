import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EventCard } from "@/components/Cards";
import { JsonLd } from "@/components/JsonLd";
import { FavoriteButton } from "@/components/FavoriteButton";
import { Media } from "@/components/Media";
import { ProductPurchase } from "@/components/ProductPurchase";
import { Reviews } from "@/components/Reviews";
import { Stars } from "@/components/Stars";
import { getProduct, money, photoUrl, products, SITE } from "@/lib/catalog";
import { getFeedbackFor, summarise } from "@/lib/feedback";
import { eventsFor, pieceInfo } from "@/lib/guides";
import { fitDescription, pageMeta } from "@/lib/seo";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

/** Words people search for, per category, for the page title. */
const CATEGORY_KEYWORDS: Record<string, string> = {
  Run: "Running Clothing", Train: "Training & Gym Wear", Court: "Tennis Clothing",
  Swim: "Swimwear", Cycle: "Cycling Clothing", Layers: "Sports Layers",
};

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return pageMeta({ title: "Piece Not Found", description: "This Podium piece doesn't exist or is no longer available.", index: false });
  const colours = p.colours.length > 1 ? `${p.colours.slice(0, -1).join(", ")} or ${p.colours.at(-1)}` : p.colours[0];
  return pageMeta({
    title: `${p.name}: ${CATEGORY_KEYWORDS[p.category] ?? p.category}`,
    description: fitDescription([p.description, `${money(p.price)} in ${colours}.`]),
    path: `/products/${p.slug}`,
  });
}

export default async function ProductPage({ params }: { params: Params }) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const reviews = await getFeedbackFor("product", p.slug);
  const { average, count } = summarise(reviews);
  const info = pieceInfo(p.slug);
  const wearAt = eventsFor(p.slug);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: p.name,
          description: p.description,
          category: p.category,
          brand: { "@type": "Brand", name: SITE.name },
          ...(p.photo && { image: photoUrl(p.photo, 1200) }),
          offers: { "@type": "Offer", price: p.price, priceCurrency: "GBP", availability: "https://schema.org/PreOrder", url: `${SITE.url}/products/${p.slug}` },
          ...(count > 0 && {
            aggregateRating: { "@type": "AggregateRating", ratingValue: average.toFixed(1), reviewCount: count },
            review: reviews.slice(0, 5).map((r) => ({
              "@type": "Review", author: { "@type": "Person", name: r.name }, datePublished: r.createdAt.slice(0, 10), reviewBody: r.body,
              reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5 },
            })),
          }),
        }}
      />
      <section className="wrap" style={{ paddingTop: 28 }}>
        <nav aria-label="Breadcrumb">
          <ol className="crumbs">
            <li><Link href="/products">Collection</Link></li>
            <li><Link href={`/products?category=${p.category}`}>{p.category}</Link></li>
            <li aria-current="page">{p.name}</li>
          </ol>
        </nav>
        <div className="detail">
          <div className="gallery">
            <Media tone={p.tone} photo={p.photo} credit className="main" sizes="(max-width: 860px) 100vw, 600px" priority />
            <div className="thumbs" aria-hidden="true">
              {/* Detail crops of the same photo, as in the design's three detail tiles. */}
              <Media tone={p.tone} photo={p.photo} decorative sizes="(max-width: 860px) 60vw, 420px" focus="50% 25%" zoom={1.7} />
              <Media tone={p.tone} photo={p.photo} decorative sizes="(max-width: 860px) 60vw, 420px" focus="50% 55%" zoom={1.4} />
              <Media tone={p.tone} photo={p.photo} decorative sizes="(max-width: 860px) 60vw, 420px" focus="40% 85%" zoom={2} />
            </div>
          </div>
          <div className="buy">
            <div>
              <span className="pill">{p.category}</span>
              <h1>{p.name}</h1>
              <div className="price-row">
                <span className="price">{money(p.price)}</span>
                <a href="#reviews" className="rating">
                  {count > 0 ? <><Stars value={average} /> {average.toFixed(1)} ({count})</> : "No reviews yet"}
                </a>
              </div>
              <p className="desc">{p.description}</p>
            </div>
            <ProductPurchase slug={p.slug} name={p.name} price={p.price} colours={p.colours} sizing={info && { chart: info.chart, fit: info.fit }} />
            <div className="pdp-save">
              <FavoriteButton slug={p.slug} name={p.name} variant="page" />
              <Link href={`/kits?add=${p.slug}`} className="kit-add-link">+ Add to one of your kits</Link>
            </div>
            <ul className="features">
              {p.features.map((f) => <li key={f}>{f}</li>)}
              <li className="plain">Delivery and returns are confirmed at checkout.</li>
            </ul>
            {info && (
              <div className="faq">
                <details>
                  <summary>Size guide</summary>
                  <div>
                    <p className="muted" style={{ fontSize: 14, marginBottom: 12 }}>{info.fit} {info.chart.note}</p>
                    <table className="size-table">
                      <caption className="sr-only">{info.chart.label} size guide</caption>
                      <thead><tr><th scope="col">Size</th>{info.chart.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
                      <tbody>
                        {Object.entries(info.chart.rows).map(([size, cells]) => (
                          <tr key={size}><th scope="row">{size}</th>{cells.map((c, i) => <td key={i}>{c}</td>)}</tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
                <details>
                  <summary>Materials and care</summary>
                  <div>
                    <p style={{ fontSize: 14, marginBottom: 10 }}>{p.features[0]}.</p>
                    <ul className="care">{info.care.map((c) => <li key={c}>{c}</li>)}</ul>
                  </div>
                </details>
              </div>
            )}
          </div>
        </div>
      </section>
      {wearAt.length > 0 && (
        <section className="wrap section" aria-labelledby="wear-title" style={{ paddingBottom: 0 }}>
          <div className="head-row" data-reveal="">
            <div><p className="eyebrow">Wear it at</p><h2 id="wear-title" className="display h-section">Made for these days</h2></div>
            <Link href="/events" className="btn btn-ghost">All events</Link>
          </div>
          <div className="grid-events" data-reveal="">
            {wearAt.map((e) => <EventCard key={e.slug} event={e} />)}
          </div>
        </section>
      )}

      <Reviews targetType="product" targetSlug={p.slug} prompt="How did it wear? Your notes help others choose well." />
    </>
  );
}
