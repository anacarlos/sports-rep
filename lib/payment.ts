// Opens Stripe's payment page. Only call from server code, with prices looked up on the server.
import "server-only";
import { auth } from "@clerk/nextjs/server";
import { headers } from "next/headers";
import { SITE } from "./catalog";
import { rateLimiter, visitorIp } from "./gemini";
import { stripe } from "./stripe";

export type CheckoutResult = { url: string } | { error: string };
type Item = { name: string; pence: number; qty: number; image?: string };

const tooMany = rateLimiter(8, 60);

export async function openPayment({ items, note, cancelPath, book = false }: {
  items: Item[]; note: string; cancelPath: string;
  /** Marks the payment as including the PDF book, which unlocks its download. */
  book?: boolean;
}): Promise<CheckoutResult> {
  const s = stripe();
  if (!s) return { error: "Checkout isn't available right now. Please try again later." };
  if (tooMany(visitorIp(await headers()))) return { error: "Please wait a minute and try again." };
  const userId = await auth().then((a) => a.userId, () => null); // buying as a guest is fine

  try {
    const session = await s.checkout.sessions.create({
      mode: "payment",
      allowed_payment_method_types: ["card"],
      line_items: items.map((i) => ({
        quantity: i.qty,
        price_data: {
          currency: "gbp",
          unit_amount: i.pence,
          // Stripe fetches the picture itself, so it has to be on the public web.
          product_data: { name: i.name, ...(i.image?.startsWith("https://") && { images: [i.image] }) },
        },
      })),
      locale: "en-GB",
      adaptive_pricing: { enabled: false }, // always pounds, like the rest of the site
      ...(userId && { client_reference_id: userId }),
      ...(book && { metadata: { book: "yes" } }),
      custom_text: { submit: { message: note } },
      success_url: `${SITE.url}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE.url}${cancelPath}`,
    });
    if (session.url) return { url: session.url };
  } catch (err) {
    console.error("Checkout: Stripe couldn't open a payment page:", err instanceof Error ? err.message : err);
  }
  return { error: "Sorry, the payment page couldn't be opened. Please try again in a moment." };
}
