import type { Metadata } from "next";
import { DownloadIcon } from "@/components/CollectionBrowser";
import { RevenueChart } from "@/components/RevenueChart";
import { compact, fillPct, filterEvents, MONTH_YEARS, unitsByCategory } from "@/lib/catalog";
import { getSiteStats } from "@/lib/stats";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Shop & Event Insights: Sales, Ratings & Reviews", path: "/insights", description: "Podium's shop and event performance at a glance: revenue, pieces sold, event fill rates and customer ratings, with every figure downloadable as CSV." });

const gbp = (n: number) => "£" + (n >= 1_000_000 ? (n / 1_000_000).toFixed(2) + "m" : compact(n));
const signed = (n: number) => (n >= 0 ? "+" : "") + n + "%";

export default async function InsightsPage() {
  const s = await getSiteStats();
  const cats = unitsByCategory();
  const maxCat = cats[0].units;
  const evs = filterEvents({});

  const kpis = [
    { label: "Revenue", value: gbp(s.revenueTotal), delta: `${signed(s.revenueGrowth)} Nov vs Dec` },
    { label: "Pieces sold", value: compact(s.piecesTotal), delta: `${signed(s.piecesGrowth)} Nov vs Dec` },
    { label: "Average event fill", value: `${s.avgFill}%`, delta: `Across ${evs.length} events` },
    { label: "Average rating", value: s.rating.toFixed(1), delta: `From ${s.reviews} reviews` },
  ];

  return (
    <section className="wrap page-top">
      <div className="head-row" data-reveal="">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1 className="display h-page">Insights</h1>
          <p className="muted" style={{ marginTop: 16, fontSize: 16 }}>Shop and event performance · Dec 2025 – Nov 2026 · sales are demo data</p>
        </div>
        <a className="btn btn-ink" style={{ height: 48, padding: "0 22px", fontSize: 14 }} href="/api/export/summary" download><DownloadIcon />Export summary CSV</a>
      </div>

      <dl className="kpis" data-reveal="">
        {kpis.map((k) => (
          <div key={k.label} className="kpi">
            <dt>{k.label}</dt>
            <dd><span className="value">{k.value}</span><span className="delta">{k.delta}</span></dd>
          </div>
        ))}
      </dl>

      <RevenueChart revenue={s.revenue} months={MONTH_YEARS} />

      <div className="insight-split" data-reveal="">
        <div className="chart-card">
          <div className="chart-card-head">
            <div><h2 className="h-card">Pieces sold by category</h2><p>Units, last 12 months</p></div>
            <a className="btn btn-sm" href="/api/export/categories" download>CSV</a>
          </div>
          <ul className="cat-bars">
            {cats.map((c) => (
              <li key={c.category}>
                <div className="row"><span>{c.category}</span><span>{c.units.toLocaleString("en-GB")}</span></div>
                <div className="bar" aria-hidden="true"><span style={{ width: `${Math.round((c.units / maxCat) * 100)}%` }} /></div>
              </li>
            ))}
          </ul>
        </div>
        <div className="chart-card" style={{ display: "flex", flexDirection: "column" }}>
          <div className="chart-card-head">
            <div><h2 className="h-card">Event fill</h2><p>Places sold of capacity, upcoming events</p></div>
            <a className="btn btn-sm" href="/api/export/events" download>CSV</a>
          </div>
          <ul className="fill-cols">
            {evs.map((e) => {
              const p = fillPct(e);
              return (
                <li key={e.slug} aria-label={`${e.name}: ${p}% full`}>
                  <b aria-hidden="true">{p}%</b>
                  <div className="col" style={{ height: `${p}%` }} aria-hidden="true" />
                  <span aria-hidden="true" title={e.name}>{e.name.split(" ")[0]}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
