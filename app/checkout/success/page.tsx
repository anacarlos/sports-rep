import type { Metadata } from "next";
import Link from "next/link";
import { ProNudge } from "@/components/AskPodium";
import { EmptyBagAfter } from "@/components/CheckoutBag";
import { paidOrder, saveOrder, type Order } from "@/lib/orders";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Thank You", index: false, description: "Your Podium practice order is complete. Podium is a demo shop, so nothing is charged and nothing will be sent." });

const pounds = (pence: number) => (pence / 100).toLocaleString("en-GB", { style: "currency", currency: "GBP", minimumFractionDigits: pence % 100 ? 2 : 0 });

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ session_id?: string | string[] }> }) {
  const { session_id } = await searchParams;
  let order: Order | null = null;
  if (typeof session_id === "string") {
    order = await paidOrder(session_id).catch((err) => { console.error("Checkout: loading the order failed:", err); return null; });
    // The payment has gone through either way, so a failed save never hides the thank-you.
    if (order) await saveOrder(order).catch((err) => console.error("Checkout: saving the order failed:", err));
  }

  if (!order) {
    return (
      <section className="wrap page-top checkout-page">
        <p className="eyebrow">Checkout</p>
        <h1 className="display h-page">We couldn&rsquo;t find that order</h1>
        <p className="lede">If you&rsquo;ve just paid, refresh this page in a moment. Otherwise your bag is still saved.</p>
        <div className="hero-actions"><Link href="/products" className="btn btn-ink">Browse the collection</Link></div>
      </section>
    );
  }

  return (
    <section className="wrap page-top checkout-page">
      {order.bag && <EmptyBagAfter orderId={order.sessionId} />}
      <p className="eyebrow">Order complete</p>
      <h1 className="display h-page">Thank you</h1>
      <p className="lede">Your practice payment went through.{order.book && " Your book is ready."}</p>
      {order.book && (
        <div className="book-ready">
          <a href={`/api/book?session_id=${order.sessionId}`} className="btn btn-ink" download>Download your book (PDF)</a>
          <p className="muted">Save the PDF now, or bookmark this page to download it again. We don&rsquo;t send it by email.</p>
        </div>
      )}
      <div className="checkout-card">
        <h2 className="h-card">Your order</h2>
        <ul>
          {order.items.map((i, n) => (
            <li key={n}><span>{i.name} <span className="muted">× {i.qty}</span></span><span>{pounds(i.pence)}</span></li>
          ))}
        </ul>
        <div className="total-row"><span className="muted">Total</span><span style={{ fontWeight: 500 }}>{pounds(order.totalPence)}</span></div>
      </div>
      <p className="note">Podium is a demo shop: no real money was taken{order.book ? "." : " and nothing will be sent."}</p>
      <div className="hero-actions">
        <Link href="/products" className={order.book ? "btn btn-ghost" : "btn btn-ink"}>Keep browsing</Link>
        <Link href="/events" className="btn btn-ghost">Find an event</Link>
      </div>
      <ProNudge />
    </section>
  );
}
