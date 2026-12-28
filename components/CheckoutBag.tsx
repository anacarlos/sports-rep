"use client";

import { useEffect } from "react";
import { useShop } from "./ShopProvider";

const KEY = "podium-last-order";

/** Empties the bag once after an order. Reloading the thank-you page later leaves a new bag alone. */
export function EmptyBagAfter({ orderId }: { orderId: string }) {
  const { ready, clearBag } = useShop();
  useEffect(() => {
    if (!ready) return;
    try {
      if (localStorage.getItem(KEY) === orderId) return;
      localStorage.setItem(KEY, orderId);
    } catch {}
    clearBag();
  }, [ready, orderId, clearBag]);
  return null;
}

export function OpenBagButton() {
  const { openBag } = useShop();
  return <button type="button" className="btn btn-ink" onClick={openBag}>Open your bag</button>;
}
