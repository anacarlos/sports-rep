import { filterEvents, filterProducts, getEvent, getProduct, MONTHS } from "@/lib/catalog";
import { toCsv } from "@/lib/csv";
import { getAllFeedback } from "@/lib/feedback";
import { ratingsFrom } from "@/lib/ratings";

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
  const feedback = await getAllFeedback();

  if (dataset === "products") {
    const ratings = ratingsFrom(feedback, "product");
    const rows = filterProducts({ q: sp.get("q") ?? "", category: sp.get("category") ?? "", sort: sp.get("sort") ?? "" });
    const csv = toCsv(rows, [
      { header: "Slug", value: (p) => p.slug },
      { header: "Name", value: (p) => p.name },
      { header: "Category", value: (p) => p.category },
      { header: "Sport", value: (p) => p.sport },
      { header: "Price (EUR)", value: (p) => p.price },
      { header: "Colours", value: (p) => p.colors.join("; ") },
      { header: "Average rating", value: (p) => (ratings[p.slug] ? ratings[p.slug].average.toFixed(2) : "") },
      { header: "Reviews", value: (p) => ratings[p.slug]?.count ?? 0 },
      { header: "Units sold (12 mo)", value: (p) => p.monthlyUnits.reduce((a, b) => a + b, 0) },
      ...MONTHS.map((m, i) => ({ header: `Units ${m}`, value: (p: (typeof rows)[number]) => p.monthlyUnits[i] })),
    ]);
    return csvResponse(csv, `sports-rep-products-${stamp}.csv`);
  }

  if (dataset === "events") {
    const ratings = ratingsFrom(feedback, "event");
    const rows = filterEvents({ q: sp.get("q") ?? "", sport: sp.get("sport") ?? "" });
    const csv = toCsv(rows, [
      { header: "Slug", value: (e) => e.slug },
      { header: "Name", value: (e) => e.name },
      { header: "Sport", value: (e) => e.sport },
      { header: "Date", value: (e) => e.date },
      { header: "Start", value: (e) => e.time },
      { header: "City", value: (e) => e.city },
      { header: "Venue", value: (e) => e.venue },
      { header: "Entry (EUR)", value: (e) => e.price },
      { header: "Capacity", value: (e) => e.capacity },
      { header: "Registered", value: (e) => e.registered },
      { header: "Fill %", value: (e) => Math.round((e.registered / e.capacity) * 100) },
      { header: "Average rating", value: (e) => (ratings[e.slug] ? ratings[e.slug].average.toFixed(2) : "") },
      { header: "Reviews", value: (e) => ratings[e.slug]?.count ?? 0 },
    ]);
    return csvResponse(csv, `sports-rep-events-${stamp}.csv`);
  }

  if (dataset === "feedback") {
    const csv = toCsv(feedback, [
      { header: "Date", value: (f) => f.createdAt },
      { header: "Type", value: (f) => f.targetType },
      { header: "Item", value: (f) => (f.targetType === "product" ? getProduct(f.targetSlug)?.name : getEvent(f.targetSlug)?.name) ?? f.targetSlug },
      { header: "Name", value: (f) => f.name },
      { header: "Rating", value: (f) => f.rating },
      { header: "Comment", value: (f) => f.body },
    ]);
    return csvResponse(csv, `sports-rep-feedback-${stamp}.csv`);
  }

  return new Response("Unknown dataset. Use one of: products, events, feedback.", { status: 404 });
}
