// Stripe, for practice payments. Only call from server code.
import "server-only";
import Stripe from "stripe";

let client: Stripe | undefined;

/**
 * Stripe, or null when STRIPE_SECRET_KEY isn't set. Podium is a demo shop, so only a test key is
 * accepted: with a live key, checkout stays closed rather than taking real money.
 */
export function stripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return null;
  if (!key.startsWith("sk_test_")) {
    console.error("Checkout: STRIPE_SECRET_KEY isn't a test key (sk_test_…), so checkout is closed.");
    return null;
  }
  return (client ??= new Stripe(key, { timeout: 15_000, maxNetworkRetries: 1 }));
}
