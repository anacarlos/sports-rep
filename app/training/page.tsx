import type { Metadata } from "next";
import Link from "next/link";
import { AskStrip } from "@/components/AskPodium";
import { TrainingBrowser } from "@/components/TrainingBrowser";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Free Workout Plans for Running, Swimming & Hiking", path: "/training", description: "Free workout plans for running, swimming and hiking, from your first 5K to a multi-day trek. See a typical week, how each plan builds and the kit to wear." });

export default function TrainingPage() {
  return (
    <section className="wrap page-top">
      <div className="page-intro">
        <Link href="/" className="back" style={{ marginBottom: 24 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          Back to home
        </Link>
        <p className="eyebrow">Train</p>
        <h1 className="display h-page">Workout plans</h1>
        <p className="lede">Plans for running, swimming and hiking, from your first steps to your longest days. Each one shows a typical week, how it builds and the kit that suits it.</p>
      </div>
      <TrainingBrowser />
      <AskStrip title="Not sure which plan suits you?" text="Tell Podium your sport, your level and what you're training for." draft="Which workout plan suits me? I'm " />
      <p className="note" style={{ marginTop: 56 }}>
        These plans are general guidance, not medical advice. If you&apos;re new to exercise, returning from injury or have a health condition, check with a doctor first. Swap sessions around to fit your week, and take an extra rest day whenever you need one.
      </p>
    </section>
  );
}
