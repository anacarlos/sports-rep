import type { Metadata } from "next";
import Link from "next/link";
import { EventsBrowser } from "@/components/EventsBrowser";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "UK Sports Events: Half Marathons, Trail & Swims", path: "/events", description: "Enter small-field UK sports events: half marathons, trail races, open water swims, cycling sportives, a tennis pro-am and charity five-a-side football." });

export default function EventsPage() {
  return (
    <section className="wrap page-top">
      <div className="page-intro">
        <Link href="/" className="back" style={{ marginBottom: 24 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          Back to home
        </Link>
        <p className="eyebrow">Take part</p>
        <h1 className="display h-page">Events</h1>
        <p className="lede">Half marathons, trail races, pro-ams, open water, sportives and charity football. Small fields, good food, proper finish lines.</p>
      </div>
      <EventsBrowser />
    </section>
  );
}
