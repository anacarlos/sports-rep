// Stripe tells us here when a payment completes, so an order is saved even if the buyer closes the
// tab before the thank-you page. Needs STRIPE_WEBHOOK_SECRET; until it's set, this stays switched off.
import { paidOrder, saveOrder } from "@/lib/orders";
import { stripe } from "@/lib/stripe";

export async function POST(req: Request) {
  const s = stripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!s || !secret) return new Response("Not set up", { status: 503 });

  let event;
  try {
    // Proves the message is from Stripe. It needs the body exactly as sent.
    event = await s.webhooks.constructEventAsync(await req.text(), req.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return new Response("Bad signature", { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    try {
      const order = await paidOrder(event.data.object.id);
      if (order) await saveOrder(order);
    } catch (err) {
      console.error("Stripe webhook: saving the order failed:", err);
      return new Response("Try again", { status: 500 }); // Stripe retries later.
    }
  }
  return new Response("ok");
}
