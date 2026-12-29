// Podium Pro subscriptions. Stripe holds the subscription; `tier` on the profile follows it.
// Every change goes through syncSubscription, which asks Stripe for the latest state, so it doesn't
// matter whether the webhook, the welcome page or Account settings gets there first.
import "server-only";
import type Stripe from "stripe";
import { headers } from "next/headers";
import { SITE } from "./catalog";
import { rateLimiter, visitorIp } from "./gemini";
import type { CheckoutResult } from "./payment";
import { getProfile, saveSubscription, type Profile } from "./profiles";
import { stripe } from "./stripe";
import { PRO_PRICE } from "./tiers";

/** Statuses that count as Pro. "past_due" keeps Pro while Stripe retries a failed renewal. */
const LIVE: Stripe.Subscription.Status[] = ["active", "trialing", "past_due"];
const CLOSED = { error: "Checkout isn't available right now. Please try again later." };
const tooMany = rateLimiter(8, 60);

/** The monthly Pro price in Stripe, made the first time it's needed. A new PRO_PRICE makes a new one. */
async function proPrice(s: Stripe) {
  const pence = Math.round(PRO_PRICE * 100);
  const key = `podium_pro_monthly_gbp_${pence}`;
  const found = (await s.prices.list({ lookup_keys: [key], active: true, limit: 1 })).data[0];
  if (found) return found.id;
  const price = await s.prices.create({
    currency: "gbp", unit_amount: pence, recurring: { interval: "month" }, lookup_key: key, transfer_lookup_key: true,
    product_data: { name: "Podium Pro" },
  });
  return price.id;
}

/** Settings for Stripe's "manage plan" page: cancel at the end of the paid month, change card, see invoices. */
let portalId: string | undefined;
async function portalSettings(s: Stripe) {
  if (portalId) return portalId;
  const mine = (await s.billingPortal.configurations.list({ active: true, limit: 100 })).data.find((c) => c.metadata?.podium === "pro");
  return (portalId = (mine ?? (await s.billingPortal.configurations.create({
    metadata: { podium: "pro" },
    business_profile: { headline: "Podium Pro (demo shop: practice payments only)" },
    features: {
      subscription_cancel: { enabled: true, mode: "at_period_end" },
      payment_method_update: { enabled: true },
      invoice_history: { enabled: true },
    },
  }))).id);
}

/** Opens Stripe's payment page for Pro. */
export async function openProCheckout(me: Profile): Promise<CheckoutResult> {
  const s = stripe();
  if (!s) return CLOSED;
  if (tooMany(visitorIp(await headers()))) return { error: "Please wait a minute and try again." };
  try {
    // Never sell a second subscription to someone who already has one.
    if (me.stripe_customer_id) {
      const subs = await s.subscriptions.list({ customer: me.stripe_customer_id, limit: 10 });
      const current = subs.data.find((x) => LIVE.includes(x.status) && x.metadata.user_id === me.id);
      if (current) {
        await syncSubscription(current.id);
        return { url: `${SITE.url}/account` };
      }
    }
    const session = await s.checkout.sessions.create({
      mode: "subscription",
      allowed_payment_method_types: ["card"],
      line_items: [{ price: await proPrice(s), quantity: 1 }],
      locale: "en-GB",
      adaptive_pricing: { enabled: false }, // always pounds, like the rest of the site
      client_reference_id: me.id,
      subscription_data: { metadata: { user_id: me.id } }, // how the webhook knows whose plan to change
      ...(me.stripe_customer_id && { customer: me.stripe_customer_id }),
      custom_text: { submit: { message: `Podium is a demo shop: this is a practice subscription. Use the test card 4242 4242 4242 4242, never a real one. It renews monthly until you cancel in Account settings. By subscribing, you agree to our [terms](${SITE.url}/terms) and [refund policy](${SITE.url}/refunds).` } },
      success_url: `${SITE.url}/pricing/welcome?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE.url}/pricing`,
    });
    if (session.url) return { url: session.url };
  } catch (err) {
    console.error("Pro: Stripe couldn't open a payment page:", err instanceof Error ? err.message : err);
  }
  return { error: "Sorry, the payment page couldn't be opened. Please try again in a moment." };
}

/** Opens Stripe's page for cancelling, renewing, changing card and seeing invoices. */
export async function openPortal(me: Profile): Promise<CheckoutResult> {
  const s = stripe();
  if (!s || !me.stripe_customer_id) return { error: "There's no subscription to manage on this account." };
  if (tooMany(visitorIp(await headers()))) return { error: "Please wait a minute and try again." };
  try {
    const session = await s.billingPortal.sessions.create({
      customer: me.stripe_customer_id, configuration: await portalSettings(s), locale: "en-GB", return_url: `${SITE.url}/account`,
    });
    return { url: session.url };
  } catch (err) {
    console.error("Pro: Stripe couldn't open the manage page:", err instanceof Error ? err.message : err);
    return { error: "Sorry, that page couldn't be opened. Please try again in a moment." };
  }
}

/** Reads a subscription from Stripe and moves its owner to Pro, or back to Free once it has ended. */
export async function syncSubscription(id: string): Promise<void> {
  const s = stripe();
  if (!s) return;
  const sub = await s.subscriptions.retrieve(id);
  const profile = sub.metadata.user_id ? await getProfile(sub.metadata.user_id) : null;
  if (!profile) return; // not one of ours

  if (LIVE.includes(sub.status)) {
    await saveSubscription(profile.id, {
      tier: "pro",
      stripe_customer_id: typeof sub.customer === "string" ? sub.customer : sub.customer.id,
      stripe_subscription_id: sub.id,
      pro_ends_at: sub.cancel_at ? new Date(sub.cancel_at * 1000).toISOString() : null,
    });
  } else if (profile.stripe_subscription_id === sub.id) {
    // Only the subscription that made them Pro can take it away: an old one, or a payment that
    // never went through, changes nothing.
    await saveSubscription(profile.id, { tier: "free", stripe_subscription_id: null, pro_ends_at: null });
  }
}

/** After paying: true once the subscription from this Checkout session has started and the plan is saved. */
export async function finishProCheckout(sessionId: string, userId: string): Promise<boolean> {
  const s = stripe();
  if (!s || !/^cs_test_\w{10,240}$/.test(sessionId)) return false;
  const session = await s.checkout.sessions.retrieve(sessionId);
  if (session.mode !== "subscription" || session.status !== "complete" || session.client_reference_id !== userId || !session.subscription) return false;
  await syncSubscription(typeof session.subscription === "string" ? session.subscription : session.subscription.id);
  return (await getProfile(userId))?.tier === "pro";
}
