"use client";

import { useEffect, useState } from "react";
import type { CheckoutResult } from "@/lib/payment";

/** Goes straight to Stripe's payment page. `start` is the server action that opens it. */
export function BuyNow({ start, label, className = "btn btn-ink btn-block" }: {
  start: () => Promise<CheckoutResult>; label: string; className?: string;
}) {
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState("");

  async function buy() {
    setOpening(true);
    setError("");
    const res = await start().catch(() => ({ error: "Sorry, the payment page couldn't be opened. Please try again in a moment." }));
    if ("url" in res) return window.location.assign(res.url);
    setError(res.error);
    setOpening(false);
  }

  // Coming back with the browser's Back button can bring this page back exactly as it was left.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => e.persisted && setOpening(false);
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  return (
    <>
      <button type="button" className={className} onClick={buy} disabled={opening}>{opening ? "Opening secure checkout…" : label}</button>
      {error && <p className="bag-error" role="alert">{error}</p>}
    </>
  );
}
