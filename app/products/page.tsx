import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/Cards";
import { CATEGORIES, filterProducts } from "@/lib/catalog";
import { getRatings, NO_RATING } from "@/lib/ratings";

export const metadata: Metadata = {
  title: "The Collection",
  description: "Premium running shoes, technical apparel, accessories and equipment, each piece reviewed by our community.",
  alternates: { canonical: "/products" },
};

type SP = Promise<{ q?: string; category?: string; sort?: string }>;

export default async function ProductsPage({ searchParams }: { searchParams: SP }) {
  const { q = "", category = "", sort = "featured" } = await searchParams;
  const list = filterProducts({ q, category, sort });
  const ratings = await getRatings("product");
  const exportQs = new URLSearchParams(Object.entries({ q, category, sort }).filter(([, v]) => v)).toString();

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <ol><li><Link href="/">Home</Link></li><li aria-current="page">Collection</li></ol>
          </nav>
          <h1>The Collection</h1>
          <p className="lede">Considered pieces for training, competition and everything between.</p>
        </div>
      </header>

      <section className="section-tight" aria-label="Products">
        <div className="container">
          <form className="filters" method="get" role="search" aria-label="Filter products">
            <div className="field field-wide">
              <label htmlFor="pf-q">Search</label>
              <input id="pf-q" name="q" type="search" className="input" defaultValue={q} placeholder="e.g. running, leather, violet" />
            </div>
            <div className="field">
              <label htmlFor="pf-cat">Category</label>
              <select id="pf-cat" name="category" className="select" defaultValue={category}>
                <option value="">All categories</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="pf-sort">Sort by</label>
              <select id="pf-sort" name="sort" className="select" defaultValue={sort}>
                <option value="featured">Featured</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="name">Name A–Z</option>
              </select>
            </div>
            <div className="filter-actions">
              <button type="submit" className="btn btn-primary">Apply</button>
              {(q || category || sort !== "featured") && <Link href="/products" className="btn btn-ghost">Reset</Link>}
            </div>
          </form>

          <div className="toolbar">
            <p role="status">{list.length} {list.length === 1 ? "piece" : "pieces"}{category ? ` in ${category}` : ""}{q ? ` matching “${q}”` : ""}</p>
            <a className="btn btn-ghost btn-sm" href={`/api/export/products${exportQs ? `?${exportQs}` : ""}`} download>
              Export to CSV
            </a>
          </div>

          {list.length ? (
            <div className="grid grid-products">
              {list.map((p) => <ProductCard key={p.slug} product={p} rating={ratings[p.slug] ?? NO_RATING} headingLevel="h2" />)}
            </div>
          ) : (
            <div className="empty">
              <h2>Nothing matches yet</h2>
              <p className="muted">Try a different search or <Link href="/products" className="link-arrow">browse everything</Link>.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
