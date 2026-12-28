import type { Metadata } from "next";
import Link from "next/link";
import { OpenBagButton } from "@/components/CheckoutBag";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Checkout Cancelled", index: false, description: "Your Podium checkout was cancelled. Nothing was paid, and your bag is still saved on this device." });

export default function CancelledPage() {
  return (
    <section className="wrap page-top checkout-page">
      <p className="eyebrow">Checkout</p>
      <h1 className="display h-page">No problem</h1>
      <p className="lede">You left the payment page, so nothing was paid. Your bag is just as you left it.</p>
      <div className="hero-actions">
        <OpenBagButton />
        <Link href="/products" className="btn btn-ghost">Keep browsing</Link>
      </div>
    </section>
  );
}
