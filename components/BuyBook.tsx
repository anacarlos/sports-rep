"use client";

import { useEffect, useState } from "react";
import { buyBook } from "@/app/checkout/bookActions";

export function BuyBook({ label }: { label: string }) {
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState("");

  async function buy() {
    setOpening(true);
    setError("");
    const res = await buyBook().catch(() => ({ error: "Sorry, the payment page couldn't be opened. Please try again in a moment." }));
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
      <button type="button" className="btn btn-ink btn-block" onClick={buy} disabled={opening}>{opening ? "Opening secure checkout…" : label}</button>
      {error && <p className="bag-error" role="alert">{error}</p>}
    </>
  );
}
