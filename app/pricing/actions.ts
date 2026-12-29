"use server";

import type { CheckoutResult } from "@/lib/payment";
import { myProfile } from "@/lib/profiles";
import { openPortal, openProCheckout } from "@/lib/subscription";

const me = () => myProfile().catch((err) => { console.error("Pro: loading the profile failed:", err); return null; });

/** "Upgrade to Pro": opens Stripe's payment page for the signed-in person. */
export async function upgradeToPro(): Promise<CheckoutResult> {
  const profile = await me();
  return profile ? openProCheckout(profile) : { error: "Please sign in first, then try again." };
}

/** "Manage plan": opens Stripe's page for cancelling or changing card. */
export async function managePlan(): Promise<CheckoutResult> {
  const profile = await me();
  return profile ? openPortal(profile) : { error: "Please sign in first, then try again." };
}
