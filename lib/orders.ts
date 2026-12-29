// Paid orders: read from Stripe, kept in Supabase. Only call from server code.
import "server-only";
import type Stripe from "stripe";
import { stripe } from "./stripe";
import { checkSupabase, supabaseTable } from "./supabase";

export type OrderItem = { name: string; qty: number; pence: number };
export type Order = { sessionId: string; userId: string | null; items: OrderItem[]; totalPence: number; currency: string; paidAt: string; /** Includes the PDF book. */ book: boolean; /** Paid for the whole bag. */ bag: boolean };

const SESSION = /^cs_test_\w{10,240}$/;

/** The order for a Stripe Checkout session, straight from Stripe. Null if there's no such session or it isn't paid. */
export async function paidOrder(sessionId: string): Promise<Order | null> {
  const s = stripe();
  if (!s || !SESSION.test(sessionId)) return null;
  let session: Stripe.Checkout.Session;
  try {
    session = await s.checkout.sessions.retrieve(sessionId, { expand: ["line_items"] });
  } catch (err) {
    if ((err as { code?: string }).code === "resource_missing") return null;
    throw err;
  }
  if (session.mode !== "payment" || session.payment_status !== "paid") return null; // Pro subscriptions aren't orders
  return {
    sessionId: session.id,
    userId: session.client_reference_id,
    items: (session.line_items?.data ?? []).map((l) => ({ name: l.description ?? "Item", qty: l.quantity ?? 1, pence: l.amount_total })),
    totalPence: session.amount_total ?? 0,
    currency: session.currency ?? "gbp",
    paidAt: new Date(session.created * 1000).toISOString(),
    book: session.metadata?.book === "yes",
    bag: session.metadata?.bag === "yes",
  };
}

/** Saves an order once, however many times it's called. */
export async function saveOrder(o: Order) {
  const db = supabaseTable("orders");
  if (!db) throw new Error("Supabase isn't set up, so orders can't be saved.");
  await checkSupabase(await fetch(`${db.endpoint}?on_conflict=session_id`, {
    method: "POST", cache: "no-store",
    headers: { ...db.headers, "Content-Type": "application/json", Prefer: "resolution=ignore-duplicates,return=minimal" },
    body: JSON.stringify({
      session_id: o.sessionId, user_id: o.userId, items: o.items, total_pence: o.totalPence, currency: o.currency, paid_at: o.paidAt,
    }),
  }));
}
