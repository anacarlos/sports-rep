"use client";

// The bottom of each card on /pricing: what this person can do about that plan.
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { upgradeToPro } from "@/app/pricing/actions";
import type { Tier } from "@/lib/tiers";
import { BuyNow, ManagePlan } from "./BuyNow";
import { LegalNote } from "./LegalNote";
import { useSubscribed, useTier } from "./ProfileProvider";

export function PlanAction({ plan }: { plan: Tier }) {
  const { isLoaded, isSignedIn } = useUser();
  const tier = useTier();
  const subscribed = useSubscribed();

  if (tier === plan) {
    return (
      <div className="plan-actions">
        <p className="plan-state is-current">Your current plan</p>
        {plan === "pro" && subscribed && <ManagePlan className="btn btn-line btn-block" />}
      </div>
    );
  }
  if (tier === "pro") return <p className="plan-state">Included in Pro</p>;
  if (tier === "free") return <div className="plan-actions"><BuyNow start={upgradeToPro} label="Upgrade to Pro" /><p className="legal-note">Renews every month until you cancel.</p><LegalNote action="subscribing" refunds /></div>;
  if (isLoaded && !isSignedIn && plan === "pro") return <Link href="/sign-in?redirect_url=/pricing" className="btn btn-ink btn-block">Sign in to upgrade</Link>;
  if (isLoaded && !isSignedIn) return <Link href="/sign-up" className="btn btn-ink btn-block">Create a free account</Link>;
  return <p className="plan-state" aria-hidden="true">&nbsp;</p>; // still finding out who this is
}
