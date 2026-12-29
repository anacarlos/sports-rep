"use client";

// The bottom of each card on /pricing: what this person can do about that plan.
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import type { Tier } from "@/lib/tiers";
import { useTier } from "./ProfileProvider";

export function PlanAction({ plan }: { plan: Tier }) {
  const { isLoaded, isSignedIn } = useUser();
  const tier = useTier();

  if (tier === plan) return <p className="plan-state is-current">Your current plan</p>;
  if (plan === "pro") return <p className="plan-state">Coming soon</p>;
  if (tier === "pro") return <p className="plan-state">Included in Pro</p>;
  if (isLoaded && !isSignedIn) return <Link href="/sign-up" className="btn btn-ink btn-block">Create a free account</Link>;
  return <p className="plan-state" aria-hidden="true">&nbsp;</p>; // still finding out who this is
}
