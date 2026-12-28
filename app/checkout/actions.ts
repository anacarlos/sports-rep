"use server";

import { getProduct, photoUrl, SIZES } from "@/lib/catalog";
import { openPayment, type CheckoutResult } from "@/lib/payment";

export type CheckoutLine = { slug: string; colour: string; size: string; qty: number };

const MAX_LINES = 30;
const MAX_QTY = 10;

/** Opens a Stripe payment page for the bag. Only what's in the bag comes from the browser: prices are looked up here. */
export async function startCheckout(lines: CheckoutLine[]): Promise<CheckoutResult> {
  if (!Array.isArray(lines) || lines.length === 0) return { error: "Your bag is empty." };
  if (lines.length > MAX_LINES) return { error: `Please check out with up to ${MAX_LINES} different items at a time.` };

  const items = [];
  for (const l of lines) {
    const p = getProduct(String(l?.slug));
    if (!p || !(p.colours as string[]).includes(l.colour) || !(SIZES as readonly string[]).includes(l.size)) {
      return { error: "Something in your bag is no longer available. Please remove it and add it again." };
    }
    if (!Number.isInteger(l.qty) || l.qty < 1 || l.qty > MAX_QTY) return { error: `You can buy up to ${MAX_QTY} of each item.` };
    items.push({ name: `${p.name} (${l.colour}, ${l.size})`, pence: Math.round(p.price * 100), qty: l.qty, image: p.photo && photoUrl(p.photo, 480, 1) });
  }

  return openPayment({
    items,
    note: "Podium is a demo shop: this is a practice payment and nothing will be sent. Use the test card 4242 4242 4242 4242, never a real one.",
    cancelPath: "/checkout/cancelled",
  });
}
