import type { Metadata } from "next";
import Link from "next/link";
import { HelpCentre } from "@/components/HelpCentre";
import { JsonLd } from "@/components/JsonLd";
import { HELP } from "@/lib/help";

export const metadata: Metadata = {
  title: "Help",
  description: "Answers about every part of Podium: shopping and sizes, events and entries, workout plans, locations, reviews, downloads, your account, accessibility and privacy.",
  alternates: { canonical: "/help" },
};

export default function HelpPage() {
  const faq = HELP.flatMap((t) => t.items);
  return (
    <section className="wrap page-top">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
        }}
      />
      <div className="page-intro" data-reveal="">
        <Link href="/" className="back" style={{ marginBottom: 24 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          Back to home
        </Link>
        <p className="eyebrow">Help centre</p>
        <h1 className="display h-page">How can we help?</h1>
        <p className="lede">Answers about every part of Podium, from sizes and your bag to events, workout plans, reviews and your data.</p>
      </div>
      <HelpCentre />
    </section>
  );
}
