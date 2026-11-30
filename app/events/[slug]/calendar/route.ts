import { events, SITE } from "@/lib/catalog";
import { icsFor } from "@/lib/guides";

export function generateStaticParams() {
  return events.map((e) => ({ slug: e.slug }));
}

/** Downloadable calendar file (.ics) for one event, with a reminder the day before. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const ics = icsFor((await params).slug, SITE.url);
  if (!ics) return new Response("Event not found.", { status: 404 });
  return new Response(ics.body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${ics.filename}"`,
    },
  });
}
