// "Your plan" on Account settings: the person's plan and how many chat questions they have left today.
import Link from "next/link";
import { AI_LIMITS, questions, type ChatAllowance } from "@/lib/aiAllowance";
import { TIER_LABEL } from "@/lib/tiers";
import { ManagePlan } from "./BuyNow";

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });

export function PlanBox({ plan, subscribed, endsAt }: { plan: ChatAllowance; subscribed: boolean; endsAt: string | null }) {
  const { tier, limit, left } = plan;
  return (
    <section className="plan-box" aria-labelledby="your-plan">
      <div>
        <h2 id="your-plan" className="profile-form-title">Your plan <span className={`profile-badge is-${tier}`}>{TIER_LABEL[tier]}</span></h2>
        <p className="muted">
          {questions(limit)} a day in the chat{left === null ? "." : <>, <strong>{left} left today</strong>.</>}
          {tier === "free" && ` Pro gives you ${AI_LIMITS.chat.proDay}.`}
        </p>
        {tier === "pro" && endsAt && <p className="muted">You&rsquo;ve cancelled. Pro lasts until {day.format(new Date(endsAt))}, then you&rsquo;re back on Free.</p>}
      </div>
      {tier === "free" && <Link href="/pricing" className="btn btn-ink">See Pro</Link>}
      {tier === "pro" && subscribed && <div><ManagePlan className="btn btn-line" /></div>}
    </section>
  );
}
