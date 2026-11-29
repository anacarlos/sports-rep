import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/Cards";
import { FeedbackSection } from "@/components/FeedbackSection";
import { JsonLd } from "@/components/JsonLd";
import { Photo } from "@/components/Photo";
import { Stars } from "@/components/Stars";
import { formatPrice, getProduct, products, SITE } from "@/lib/catalog";
import { getFeedbackFor, summarise } from "@/lib/feedback";
import { getRatings, NO_RATING } from "@/lib/ratings";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const product = getProduct((await params).slug);
  if (!product) return { title: "Product not found" };
  return {
    title: `${product.name} · ${product.category}`,
    description: product.description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: { type: "website", title: product.name, description: product.description, url: `/products/${product.slug}` },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const product = getProduct((await params).slug);
  if (!product) notFound();

  const reviews = await getFeedbackFor("product", product.slug);
  const { average, count } = summarise(reviews);
  const ratings = await getRatings("product");
  const related = products.filter((p) => p.category === product.category && p.slug !== product.slug).slice(0, 3);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          description: product.description,
          image: `${SITE.url}${product.image}`,
          category: product.category,
          brand: { "@type": "Brand", name: SITE.name },
          offers: { "@type": "Offer", price: product.price, priceCurrency: "EUR", availability: "https://schema.org/InStock", url: `${SITE.url}/products/${product.slug}` },
          ...(count > 0 && {
            aggregateRating: { "@type": "AggregateRating", ratingValue: average.toFixed(1), reviewCount: count },
            review: reviews.slice(0, 5).map((r) => ({
              "@type": "Review",
              author: { "@type": "Person", name: r.name },
              datePublished: r.createdAt.slice(0, 10),
              reviewBody: r.body,
              reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5 },
            })),
          }),
        }}
      />

      <section className="section-tight">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <ol>
              <li><Link href="/">Home</Link></li>
              <li><Link href="/products">Collection</Link></li>
              <li><Link href={`/products?category=${product.category}`}>{product.category}</Link></li>
              <li aria-current="page">{product.name}</li>
            </ol>
          </nav>

          <div className="detail-grid">
            <div className="detail-sticky">
              <div className="detail-media ratio-portrait">
                <Photo src={product.image} alt={product.imageAlt} sizes="(max-width: 860px) 100vw, 560px" priority />
              </div>
            </div>

            <div className="detail-info">
              <div className="card-meta"><span className="tag">{product.category}</span><span>{product.sport}</span></div>
              <h1>{product.name}</h1>
              <a href="#feedback" className="stars-link"><Stars value={average} count={count} /></a>
              <p className="price">{formatPrice(product.price)}</p>
              <p className="lede">{product.description}</p>

              <div>
                <h2 className="label" style={{ fontFamily: "var(--font-body)", fontSize: "0.85rem", fontWeight: 600, marginBottom: 10 }}>Colours</h2>
                <ul className="swatches">{product.colors.map((c) => <li key={c}>{c}</li>)}</ul>
              </div>

              <div>
                <h2 style={{ fontFamily: "var(--font-body)", fontSize: "0.85rem", fontWeight: 600, marginBottom: 10 }}>Details</h2>
                <ul className="checklist">{product.details.map((d) => <li key={d}>{d}</li>)}</ul>
              </div>

              <div className="hero-actions" style={{ marginTop: 4 }}>
                <a href="#feedback" className="btn btn-primary">Write a review</a>
                <Link href="/products" className="btn btn-ghost">Back to collection</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FeedbackSection targetType="product" targetSlug={product.slug} targetName={product.name} />

      {related.length > 0 && (
        <section className="section-tight" aria-labelledby="related-title">
          <div className="container">
            <div className="section-head"><h2 id="related-title">You may also like</h2></div>
            <div className="grid grid-products">
              {related.map((p) => <ProductCard key={p.slug} product={p} rating={ratings[p.slug] ?? NO_RATING} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
