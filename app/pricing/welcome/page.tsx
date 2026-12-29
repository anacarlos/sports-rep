import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { AskStrip } from "@/components/AskPodium";
import { AI_LIMITS, questions } from "@/lib/aiAllowance";
import { pageMeta } from "@/lib/seo";
import { finishProCheckout } from "@/lib/subscription";

export const metadata: Metadata = pageMeta({ title: "Welcome to Pro", index: false, description: "Your Podium Pro practice subscription. Podium is a demo shop, so nothing is charged." });

// Stripe sends people here after paying. The plan is saved here too, so it works even before the webhook arrives.
export default async function WelcomePage({ searchParams }: { searchParams: Promise<{ session_id?: string | string[] }> }) {
  const { session_id } = await searchParams;
  const { userId } = await auth();
  const ok = typeof session_id === "string" && !!userId
    && (await finishProCheckout(session_id, userId).catch((err) => { console.error("Pro: finishing the upgrade failed:", err); return false; }));

  if (!ok) {
    return (
      <section className="wrap page-top checkout-page">
        <p className="eyebrow">Podium Pro</p>
        <h1 className="display h-page">We couldn&rsquo;t confirm your upgrade</h1>
        <p className="lede">If you&rsquo;ve just paid, refresh this page in a moment, and check you&rsquo;re signed in. Your plan also shows in Account settings.</p>
        <div className="hero-actions">
          <Link href="/account" className="btn btn-ink">Account settings</Link>
          <Link href="/pricing" className="btn btn-ghost">Back to pricing</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="wrap page-top checkout-page">
      <p className="eyebrow">Podium Pro</p>
      <h1 className="display h-page">You&rsquo;re on Pro</h1>
      <p className="lede">You can now ask {questions(AI_LIMITS.chat.proDay)} a day in the chat.</p>
      <AskStrip title="Try it now" text="Ask about kit, events or training." />
      <p className="note">Podium is a demo shop: no real money was taken. You can cancel any time in <Link href="/account" className="pp-inline-link">Account settings</Link>.</p>
    </section>
  );
}
