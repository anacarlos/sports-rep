import { events, fillPct, filterEvents, filterProducts, getEvent, getProduct, MONTH_YEARS, unitsByCategory, unitsSold } from "@/lib/catalog";
import { toCsv } from "@/lib/csv";
import { ratingsFrom } from "@/lib/ratings";
import { getSiteStats } from "@/lib/stats";

export const dynamic = "force-dynamic";

function csvResponse(body: string, filename: string) {
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}

export async function GET(request: Request, { params }: { params: Promise<{ dataset: string }> }) {
  const { dataset } = await params;
  const sp = new URL(request.url).searchParams;
  const stamp = new Date().toISOString().slice(0, 10);
  const stats = await getSiteStats();
  const { feedback } = stats;

  if (dataset === "products") {
    const ratings = ratingsFrom(feedback, "product");
    const avg = Object.fromEntries(Object.entries(ratings).map(([k, v]) => [k, v.average]));
    const rows = filterProducts({ q: sp.get("q") ?? "", category: sp.get("category") ?? "", sort: sp.get("sort") ?? "" }, avg);
    const csv = toCsv(rows, [
      { header: "Name", value: (p) => p.name },
      { header: "Category", value: (p) => p.category },
      { header: "Price (GBP)", value: (p) => p.price },
      { header: "Colours", value: (p) => p.colours.join(" / ") },
      { header: "Average rating", value: (p) => (ratings[p.slug] ? ratings[p.slug].average.toFixed(2) : "") },
      { header: "Reviews", value: (p) => ratings[p.slug]?.count ?? 0 },
      { header: "Units sold (12 months)", value: (p) => unitsSold(p) },
    ]);
    return csvResponse(csv, `podium-collection-${stamp}.csv`);
  }

  if (dataset === "events") {
    const ratings = ratingsFrom(feedback, "event");
    const rows = filterEvents({ q: sp.get("q") ?? "", sport: sp.get("sport") ?? "", city: sp.get("city") ?? "" });
    const csv = toCsv(rows, [
      { header: "Event", value: (e) => e.name },
      { header: "Sport", value: (e) => e.sport },
      { header: "City", value: (e) => e.city },
      { header: "Venue", value: (e) => e.venue },
      { header: "Date", value: (e) => e.date },
      { header: "Format", value: (e) => e.format },
      { header: "Entry (GBP)", value: (e) => e.price },
      { header: "Capacity", value: (e) => e.capacity },
      { header: "Sold", value: (e) => e.sold },
      { header: "Fill %", value: (e) => fillPct(e) },
      { header: "Average rating", value: (e) => (ratings[e.slug] ? ratings[e.slug].average.toFixed(2) : "") },
      { header: "Reviews", value: (e) => ratings[e.slug]?.count ?? 0 },
    ]);
    return csvResponse(csv, `podium-events-${stamp}.csv`);
  }

  if (dataset === "feedback") {
    const csv = toCsv(feedback, [
      { header: "Date", value: (f) => f.createdAt },
      { header: "Type", value: (f) => f.targetType },
      { header: "Item", value: (f) => (f.targetType === "product" ? getProduct(f.targetSlug)?.name : getEvent(f.targetSlug)?.name) ?? f.targetSlug },
      { header: "Name", value: (f) => f.name },
      { header: "Rating", value: (f) => f.rating },
      { header: "Fit", value: (f) => f.fit ?? "" },
      { header: "Comment", value: (f) => f.body },
    ]);
    return csvResponse(csv, `podium-feedback-${stamp}.csv`);
  }

  if (dataset === "revenue") {
    const range = sp.get("range") === "6" ? 6 : 12;
    const rows = MONTH_YEARS.map((month, i) => ({ month, revenue: stats.revenue[i], pieces: stats.pieces[i] })).slice(-range);
    const csv = toCsv(rows, [
      { header: "Month", value: (r) => r.month },
      { header: "Revenue (GBP)", value: (r) => r.revenue },
      { header: "Pieces sold", value: (r) => r.pieces },
    ]);
    return csvResponse(csv, `podium-revenue-${range}m-${stamp}.csv`);
  }

  if (dataset === "categories") {
    const csv = toCsv(unitsByCategory(), [
      { header: "Category", value: (r) => r.category },
      { header: "Units (12 months)", value: (r) => r.units },
    ]);
    return csvResponse(csv, `podium-categories-${stamp}.csv`);
  }

  if (dataset === "summary") {
    const rows: [string, string | number][] = [
      ["Revenue, 12 months (GBP)", stats.revenueTotal],
      ["Pieces sold, 12 months", stats.piecesTotal],
      ["Average event fill (%)", stats.avgFill],
      ["Average rating", stats.rating.toFixed(2)],
      ["Reviews", stats.reviews],
      ["Products", stats.productCount],
      ["Events", events.length],
    ];
    const csv = toCsv(rows, [
      { header: "Metric", value: (r) => r[0] },
      { header: "Value", value: (r) => r[1] },
    ]);
    return csvResponse(csv, `podium-insights-summary-${stamp}.csv`);
  }

  return new Response("Unknown dataset. Use one of: products, events, feedback, revenue, categories, summary.", { status: 404 });
}
