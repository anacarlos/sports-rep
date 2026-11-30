// Headline figures shared by the homepage, Insights and the summary CSV.
// Everything is computed from the catalogue and the live feedback, so no number on the site is invented.
import { events, fillPct, monthlyTotals, products } from "./catalog";
import { getAllFeedback, summarise } from "./feedback";

export async function getSiteStats() {
  const feedback = await getAllFeedback();
  const overall = summarise(feedback);
  const { pieces, revenue } = monthlyTotals();
  const piecesTotal = pieces.reduce((a, b) => a + b, 0);
  const revenueTotal = revenue.reduce((a, b) => a + b, 0);
  const fills = [...events].sort((a, b) => a.date.localeCompare(b.date)).map((e) => fillPct(e));
  const avgFill = Math.round(fills.reduce((a, b) => a + b, 0) / fills.length);
  const dist = [5, 4, 3, 2, 1].map((n) => ({ stars: n, count: feedback.filter((f) => f.rating === n).length }));
  const fiveStarShare = feedback.length ? dist[0].count / feedback.length : 0;
  const growth = (series: number[]) => Math.round(((series[series.length - 1] - series[0]) / series[0]) * 100);

  return {
    feedback,
    reviews: overall.count,
    rating: overall.average,
    dist,
    fiveStarShare,
    pieces,
    piecesTotal,
    piecesGrowth: growth(pieces),
    revenue,
    revenueTotal,
    revenueGrowth: growth(revenue),
    fills,
    avgFill,
    productCount: products.length,
    eventCount: events.length,
    cityCount: new Set(events.map((e) => e.city)).size,
  };
}
