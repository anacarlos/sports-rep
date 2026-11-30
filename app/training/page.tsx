import type { Metadata } from "next";
import Link from "next/link";
import { TrainingBrowser } from "@/components/TrainingBrowser";
import { PLAN_SPORTS, type PlanSport } from "@/lib/training";

export const metadata: Metadata = {
  title: "Workout plans",
  description: "Free workout plans for running, swimming and hiking, from a first 5K to a multi-day trek. A typical week, how each plan builds, and the kit that suits it.",
  alternates: { canonical: "/training" },
};

type SP = Promise<{ sport?: string }>;

export default async function TrainingPage({ searchParams }: { searchParams: SP }) {
  const { sport } = await searchParams;
  const initial: PlanSport = (PLAN_SPORTS as readonly string[]).includes(sport ?? "") ? (sport as PlanSport) : "Running";
  return (
    <section className="wrap page-top">
      <div className="page-intro" data-reveal="">
        <Link href="/" className="back" style={{ marginBottom: 24 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          Back to home
        </Link>
        <p className="eyebrow">Train</p>
        <h1 className="display h-page">Workout plans</h1>
        <p className="lede">Plans for running, swimming and hiking, from your first steps to your longest days. Each one shows a typical week, how it builds and the kit that suits it.</p>
      </div>
      {/* Keyed so a link to another sport (e.g. from the Guides menu) resets the tabs. */}
      <TrainingBrowser key={initial} initial={initial} />
      <p className="note" style={{ marginTop: 56 }}>
        These plans are general guidance, not medical advice. If you&apos;re new to exercise, returning from injury or have a health condition, check with a doctor first. Swap sessions around to fit your week, and take an extra rest day whenever you need one.
      </p>
    </section>
  );
}
