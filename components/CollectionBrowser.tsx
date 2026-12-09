"use client";

import { useMemo, useState } from "react";
import { CATEGORIES, filterProducts } from "@/lib/catalog";
import type { RatingMap } from "@/lib/ratings";
import { ProductCard } from "./Cards";
import { SearchIcon } from "./SiteHeader";
import { ReadUrl, useSyncUrl } from "./UrlState";

export const DownloadIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>
);

export function CollectionBrowser({ ratings }: { ratings: RatingMap }) {
  const [q, setQ] = useState(DEFAULTS.q);
  const [category, setCategory] = useState(DEFAULTS.category);
  const [sort, setSort] = useState(DEFAULTS.sort);

  const averages = useMemo(() => Object.fromEntries(Object.entries(ratings).map(([k, v]) => [k, v.average])), [ratings]);
  const list = filterProducts({ q, category, sort }, averages);
  const params = useMemo(() => ({ q: q.trim(), category, sort }), [q, category, sort]);
  useSyncUrl(params, DEFAULTS);
  const exportQs = new URLSearchParams(Object.entries(params).filter(([k, v]) => v && v !== DEFAULTS[k as keyof typeof DEFAULTS])).toString();

  return (
    <>
      <ReadUrl onRead={(u) => { setQ(u.get("q") ?? DEFAULTS.q); setCategory(u.get("category") ?? DEFAULTS.category); setSort(u.get("sort") ?? DEFAULTS.sort); }} />
      <form className="filter-bar" role="search" aria-label="Filter the collection" onSubmit={(e) => e.preventDefault()} data-reveal="">
        <label className="search-field">
          <SearchIcon />
          <span className="sr-only">Search pieces</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pieces" />
        </label>
        <label className="sr-only" htmlFor="cat-select">Category</label>
        <select id="cat-select" className="select filter-select" style={{ flex: "0 1 170px" }} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="All">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <label className="sr-only" htmlFor="sort-select">Sort</label>
        <select id="sort-select" className="select filter-select" style={{ flex: "0 1 190px" }} value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="featured">Sort: Featured</option>
          <option value="price-asc">Price, low to high</option>
          <option value="price-desc">Price, high to low</option>
          <option value="rating">Top rated</option>
        </select>
      </form>
      <div className="result-row">
        <p className="result-label" role="status">{list.length} {list.length === 1 ? "piece" : "pieces"}</p>
        <a className="export-link" href={`/api/export/products${exportQs ? `?${exportQs}` : ""}`} download><DownloadIcon />Export to CSV</a>
      </div>
      {list.length === 0 ? (
        <div className="empty">
          <h2>Nothing matches that yet</h2>
          <p>Try a different word or category.</p>
          <button type="button" className="btn btn-ink" style={{ padding: "13px 24px", fontSize: 14 }} onClick={() => { setQ(""); setCategory("All"); setSort("featured"); }}>Clear filters</button>
        </div>
      ) : (
        <div className="grid-products">
          {list.map((p, i) => <ProductCard key={p.slug} product={p} rating={ratings[p.slug]} as="h2" priority={i < 2} />)}
        </div>
      )}
    </>
  );
}

const DEFAULTS = { q: "", category: "All", sort: "featured" };
