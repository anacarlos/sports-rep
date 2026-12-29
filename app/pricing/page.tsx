import type { Metadata } from "next";
import { PlanAction } from "@/components/PlanAction";
import { AI_LIMITS, questions } from "@/lib/aiAllowance";
import { money } from "@/lib/catalog";
import { pageMeta } from "@/lib/seo";
import { PRO_PRICE, TIER_LABEL, type Tier } from "@/lib/tiers";

const { freeDay, proDay } = AI_LIMITS.chat;

export const metadata: Metadata = pageMeta({
  title: "Pricing: Free and Pro", path: "/pricing",
  description: `Podium is free to use, with ${questions(freeDay)} a day to our chat assistant. Pro gives you ${proDay} a day for ${money(PRO_PRICE)} a month.`,
});

const PLANS: { tier: Tier; price: number; per: string; text: string; asks: number; features: string[] }[] = [
  {
    tier: "free", price: 0, per: "for good", text: "Everything you need to find your kit and your next event.", asks: freeDay,
    features: ["Every workout plan and event guide", `Up to ${AI_LIMITS.kit.memberDay} Kit Finder outfits a day`, "Save your favourites and kits"],
  },
  {
    tier: "pro", price: PRO_PRICE, per: "a month", text: "For when one answer leads to the next question.", asks: proDay,
    features: ["Everything in Free", "Room for follow-up questions on the same day"],
  },
];

const FAQ = [
  { q: "What counts as a question?", a: "Each message you send in the chat, including follow-ups. If the assistant can\u2019t answer, that one isn\u2019t counted." },
  { q: "When do I get more?", a: "Your questions reset every night at midnight UTC. Unused ones don\u2019t carry over." },
  { q: "Can I cancel?", a: "Yes, any time, from Account settings. You keep Pro until the end of the month you\u2019ve paid for, then go back to Free." },
];

export default function PricingPage() {
  return (
    <section className="wrap page-top">
      <div className="page-intro">
        <p className="eyebrow">Pricing</p>
        <h1 className="display h-page">Ask once, or ask more</h1>
        <p className="lede">Podium is free to use. Pro is for people who want more from Ask Podium, our chat assistant for kit, events and training.</p>
      </div>

      <ul className="plans">
        {PLANS.map((p) => (
          <li key={p.tier} className={`plan-card is-${p.tier}`}>
            <h2 className="h-card">{TIER_LABEL[p.tier]}</h2>
            <p className="plan-price"><span className="display">{money(p.price)}</span> {p.per}</p>
            <p className="plan-text">{p.text}</p>
            <p className="plan-asks"><span className="display">{p.asks}</span> chat {p.asks === 1 ? "question" : "questions"} a day</p>
            <ul className="features">
              {p.features.map((f) => <li key={f}>{f}</li>)}
            </ul>
            <PlanAction plan={p.tier} />
          </li>
        ))}
      </ul>

      <p className="note plan-note">Podium is a demo shop, so Pro is a practice subscription. Use the test card 4242 4242 4242 4242 with any future date and any CVC, never a real card.</p>

      <h2 className="display h-section plan-faq-title">Good to know</h2>
      <dl className="plan-faq">
        {FAQ.map((f) => <div key={f.q}><dt>{f.q}</dt><dd>{f.a}</dd></div>)}
      </dl>
    </section>
  );
}
