"use server";

import { BOOK } from "@/lib/book";
import { SITE } from "@/lib/catalog";
import { openPayment, type CheckoutResult } from "@/lib/payment";

/** Opens a Stripe payment page for the PDF book. No account needed. */
export async function buyBook(): Promise<CheckoutResult> {
  return openPayment({
    items: [{ name: `${BOOK.title} (PDF book)`, pence: Math.round(BOOK.price * 100), qty: 1, image: `${SITE.url}/book/cover.jpg` }],
    note: `Podium is a demo shop: this is a practice payment. Use the test card 4242 4242 4242 4242, never a real one. Your PDF is ready to download straight after. By paying, you agree to our [terms](${SITE.url}/terms) and [refund policy](${SITE.url}/refunds).`,
    cancelPath: "/book",
    book: true,
  });
}
