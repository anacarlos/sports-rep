"use client";

import { useEffect, useMemo, useState } from "react";
import { CATEGORIES, filterProducts } from "@/lib/catalog";
import type { RatingMap } from "@/lib/ratings";
import { ProductCard } from "./Cards";
import { SearchIcon } from "./SiteHeader";

export const DownloadIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>
);

/** Keep the address bar in step with filters, without a navigation. */
export function useSyncUrl(params: Record<string, string>, defaults: Record<string, string>) {
  useEffect(() => {
    const qs = new URLSearchParams(Object.entries(params).filter(([k, v]) => v && v !== defaults[k])).toString();
    window.history.replaceState(window.history.state, "", qs ? `?${qs}` : window.location.pathname);
  }, [params, defaults]);
}

export function CollectionBrowser({ initial, ratings }: { initial: { q: string; category: string; sort: string }; ratings: RatingMap }) {
  const [q, setQ] = useState(initial.q);
  const [category, setCategory] = useState(initial.category || "All");
  const [sort, setSort] = useState(initial.sort || "featured");

  const averages = useMemo(() => Object.fromEntries(Object.entries(ratings).map(([k, v]) => [k, v.average])), [ratings]);
  const list = filterProducts({ q, category, sort }, averages);
  const params = useMemo(() => ({ q: q.trim(), category, sort }), [q, category, sort]);
  useSyncUrl(params, DEFAULTS);
  const exportQs = new URLSearchParams(Object.entries(params).filter(([k, v]) => v && v !== DEFAULTS[k as keyof typeof DEFAULTS])).toString();

  return (
    <>
      <form className="filter-bar" role="search" aria-label="Filter the collection" onSubmit={(e) => e.preventDefault()} data-reveal="">
        <label className="search-field">
          <SearchIcon />
          <span className="sr-only">Search pieces</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pieces" />
        </label>
        <label className="sr-only" htmlFor="cat-select">Category</label>
        <select id="cat-select" className="select" style={{ flex: "0 1 170px" }} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="All">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <label className="sr-only" htmlFor="sort-select">Sort</label>
        <select id="sort-select" className="select" style={{ flex: "0 1 190px" }} value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="featured">Sort: Featured</option>
          <option value="price-asc">Price, low to high</option>
          <option value="price-desc">Price, high to low</option>
          <option value="rating">Top rated</option>
        </select>
        <a className="export-btn" href={`/api/export/products${exportQs ? `?${exportQs}` : ""}`} download><DownloadIcon />Export to CSV</a>
      </form>
      <p className="result-label" role="status">{list.length} {list.length === 1 ? "piece" : "pieces"}</p>
      {list.length === 0 ? (
        <div className="empty">
          <h2>Nothing matches that yet</h2>
          <p>Try a different word or category.</p>
          <button type="button" className="btn btn-ink" style={{ padding: "13px 24px", fontSize: 14 }} onClick={() => { setQ(""); setCategory("All"); setSort("featured"); }}>Clear filters</button>
        </div>
      ) : (
        <div className="grid-products">
          {list.map((p) => <ProductCard key={p.slug} product={p} rating={ratings[p.slug]} as="h2" />)}
        </div>
      )}
    </>
  );
}

const DEFAULTS = { q: "", category: "All", sort: "featured" };
