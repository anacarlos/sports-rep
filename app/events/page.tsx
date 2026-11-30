import type { Metadata } from "next";
import Link from "next/link";
import { EventsBrowser } from "@/components/EventsBrowser";

export const metadata: Metadata = {
  title: "Events",
  description: "Half marathons, trail races, pro-ams, open water, sportives and charity football. Small fields, good food, proper finish lines.",
  alternates: { canonical: "/events" },
};

type SP = Promise<{ sport?: string; city?: string }>;

export default async function EventsPage({ searchParams }: { searchParams: SP }) {
  const { sport = "All", city = "All" } = await searchParams;
  return (
    <section className="wrap page-top">
      <div className="page-intro" data-reveal="">
        <Link href="/" className="back" style={{ marginBottom: 24 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          Back to home
        </Link>
        <p className="eyebrow">Take part</p>
        <h1 className="display h-page">Events</h1>
        <p className="lede">Half marathons, trail races, pro-ams, open water, sportives and charity football. Small fields, good food, proper finish lines.</p>
      </div>
      <EventsBrowser initial={{ sport, city }} />
    </section>
  );
}
