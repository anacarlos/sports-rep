// "Your plan" on Account settings: the person's plan and how many chat questions they have left today.
import Link from "next/link";
import { AI_LIMITS, questions, type ChatAllowance } from "@/lib/aiAllowance";
import { TIER_LABEL } from "@/lib/tiers";

export function PlanBox({ plan }: { plan: ChatAllowance }) {
  const { tier, limit, left } = plan;
  return (
    <section className="plan-box" aria-labelledby="your-plan">
      <div>
        <h2 id="your-plan" className="profile-form-title">Your plan <span className={`profile-badge is-${tier}`}>{TIER_LABEL[tier]}</span></h2>
        <p className="muted">
          {questions(limit)} a day in the chat{left === null ? "." : <>, <strong>{left} left today</strong>.</>}
          {tier === "free" && ` Pro gives you ${AI_LIMITS.chat.proDay}.`}
        </p>
      </div>
      {tier === "free" && <Link href="/pricing" className="btn btn-ink">See Pro</Link>}
    </section>
  );
}
