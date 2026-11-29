import type { Metadata } from "next";
import Link from "next/link";
import { BarChart, LineChart } from "@/components/Charts";
import { CATEGORIES, events, MONTHS, products } from "@/lib/catalog";
import { getAllFeedback, summarise } from "@/lib/feedback";
import { ratingsFrom } from "@/lib/ratings";

export const metadata: Metadata = {
  title: "Insights",
  description: "Sales, ratings and event registration trends across the Sports Rep collection and calendar, with CSV export.",
  alternates: { canonical: "/insights" },
};

const eur = (n: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR", notation: n >= 100000 ? "compact" : "standard", maximumFractionDigits: n >= 100000 ? 1 : 0 }).format(n);

export default async function InsightsPage() {
  const feedback = await getAllFeedback();
  const overall = summarise(feedback);
  const productRatings = ratingsFrom(feedback, "product");

  const monthly = MONTHS.map((label, i) => ({
    label,
    value: products.reduce((sum, p) => sum + p.monthlyUnits[i], 0),
    detail: `${label} ${i === 0 ? 2025 : 2026}, units sold`,
  }));
  const totalUnits = monthly.reduce((a, d) => a + d.value, 0);
  const revenue = products.reduce((sum, p) => sum + p.price * p.monthlyUnits.reduce((a, b) => a + b, 0), 0);

  const byCategory = CATEGORIES.map((c) => ({
    label: c,
    value: products.filter((p) => p.category === c).reduce((s, p) => s + p.monthlyUnits.reduce((a, b) => a + b, 0), 0),
  })).sort((a, b) => b.value - a.value);

  const ratingBars = products
    .filter((p) => productRatings[p.slug])
    .map((p) => ({ label: p.name, value: productRatings[p.slug].average, detail: `${p.name} · ${productRatings[p.slug].count} review${productRatings[p.slug].count === 1 ? "" : "s"}` }))
    .sort((a, b) => b.value - a.value);

  const fill = events
    .map((e) => ({ label: e.name, value: Math.round((e.registered / e.capacity) * 100), detail: `${e.name} · ${e.registered.toLocaleString("en-GB")} of ${e.capacity.toLocaleString("en-GB")}` }))
    .sort((a, b) => b.value - a.value);

  const peak = monthly.reduce((a, b) => (b.value > a.value ? b : a));

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <ol><li><Link href="/">Home</Link></li><li aria-current="page">Insights</li></ol>
          </nav>
          <h1>Insights</h1>
          <p className="lede">How the collection is selling, what the community thinks and how quickly events are filling. Sales figures are demo data; ratings update live as feedback arrives.</p>
        </div>
      </header>

      <section className="section-tight" aria-labelledby="kpi-title">
        <div className="container">
          <h2 id="kpi-title" className="sr-only">Key figures</h2>
          <dl className="kpis">
            <div className="kpi"><dt>Units sold</dt><dd>{totalUnits.toLocaleString("en-GB")}<span className="sub">last 12 months</span></dd></div>
            <div className="kpi"><dt>Revenue</dt><dd>{eur(revenue)}<span className="sub">last 12 months</span></dd></div>
            <div className="kpi"><dt>Average rating</dt><dd>{overall.average.toFixed(2)}<span className="sub">out of 5 across all items</span></dd></div>
            <div className="kpi"><dt>Reviews</dt><dd>{overall.count.toLocaleString("en-GB")}<span className="sub">products and events</span></dd></div>
          </dl>

          <div className="chart-grid">
            <article className="chart-card span-2" aria-labelledby="c1">
              <div className="chart-head">
                <div>
                  <h2 id="c1">Units sold per month</h2>
                  <p className="chart-sub">All products, Dec 2025 – Nov 2026. Peak in {peak.label} ({peak.value.toLocaleString("en-GB")} units).</p>
                </div>
                <a className="btn btn-ghost btn-sm" href="/api/export/products" download>Export CSV</a>
              </div>
              <LineChart data={monthly} valueHeader="Units sold" summary={`Line chart of monthly units sold, from ${monthly[0].value} in Dec 2025 to ${monthly[monthly.length - 1].value} in Nov 2026, peaking in ${peak.label}.`} />
            </article>

            <article className="chart-card" aria-labelledby="c2">
              <div className="chart-head">
                <div>
                  <h2 id="c2">Units sold by category</h2>
                  <p className="chart-sub">Last 12 months</p>
                </div>
              </div>
              <BarChart data={byCategory} valueHeader="Units sold" summary={`Bar chart of units sold by category. ${byCategory.map((d) => `${d.label} ${d.value}`).join(", ")}.`} />
            </article>

            <article className="chart-card" aria-labelledby="c3">
              <div className="chart-head">
                <div>
                  <h2 id="c3">Event registration</h2>
                  <p className="chart-sub">Share of places taken</p>
                </div>
                <a className="btn btn-ghost btn-sm" href="/api/export/events" download>Export CSV</a>
              </div>
              <BarChart data={fill} max={100} valueHeader="% full" valueFormat="percent" summary={`Bar chart of event registration as a percentage of capacity. ${fill.map((d) => `${d.label} ${d.value}%`).join(", ")}.`} />
            </article>

            <article className="chart-card span-2" aria-labelledby="c4">
              <div className="chart-head">
                <div>
                  <h2 id="c4">Average rating by product</h2>
                  <p className="chart-sub">Out of 5, products with at least one review. Updates as feedback is posted.</p>
                </div>
                <a className="btn btn-ghost btn-sm" href="/api/export/feedback" download>Export CSV</a>
              </div>
              {ratingBars.length ? (
                <BarChart data={ratingBars} max={5} valueHeader="Average rating" valueFormat="rating" summary={`Bar chart of average product rating out of 5. ${ratingBars.map((d) => `${d.label} ${d.value.toFixed(1)}`).join(", ")}.`} />
              ) : (
                <p className="muted">No product reviews yet.</p>
              )}
            </article>
          </div>
        </div>
      </section>

      <section className="section-tight" aria-labelledby="export-title">
        <div className="container">
          <div className="cta-band">
            <div>
              <h2 id="export-title">Export to CSV</h2>
              <p>Download the full datasets for Excel, Numbers or Google Sheets. Filters on the collection and events pages carry through to their exports.</p>
            </div>
            <div className="export-list">
              <a className="btn btn-light" href="/api/export/products" download>Products</a>
              <a className="btn btn-light" href="/api/export/events" download>Events</a>
              <a className="btn btn-light" href="/api/export/feedback" download>Feedback</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
