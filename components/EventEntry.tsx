"use client";

import { useState } from "react";
import { money } from "@/lib/catalog";
import { useShop } from "./ShopProvider";

type Props = { slug: string; name: string; dateLong: string; price: number; per: string; capacity: number; sold: number; unit: string };

/**
 * Entry card from the design: price, places bar, quantity and "Register now".
 * Booking isn't live yet, so registering only marks entries on this device and says so plainly.
 */
export function EventEntry({ slug, name, dateLong, price, per, capacity, sold, unit }: Props) {
  const { entries, addEntries, toast } = useShop();
  const [qty, setQty] = useState(1);
  const [noted, setNoted] = useState<number | null>(null);
  const mine = entries[slug] ?? 0;
  const taken = Math.min(capacity, sold + mine);
  const left = capacity - taken;
  const fill = Math.round((taken / capacity) * 100);
  const maxQty = Math.max(1, Math.min(6, left));
  const label = unit === "teams" ? "Teams" : "Entries";

  return (
    <aside className="entry-card" aria-labelledby="entry-title" data-reveal="">
      <h2 id="entry-title" className="sr-only">Enter {name}</h2>
      <div className="entry-price"><b>{money(price)}</b><span className="muted" style={{ fontSize: 14 }}>{per}</span></div>
      <div className="capacity">
        <div className="track thick" role="img" aria-label={`${fill}% of ${unit} taken`}><span style={{ width: `${fill}%` }} /></div>
        <div className="capacity-row"><span>{taken.toLocaleString("en-GB")} of {capacity.toLocaleString("en-GB")} {unit}</span><span>{left.toLocaleString("en-GB")} left</span></div>
      </div>

      {noted !== null ? (
        <>
          <div className="noted" role="status">
            <span className="tick" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg>
            </span>
            <p className="h-card" style={{ marginTop: 8, color: "var(--ink)" }}>Noted.</p>
            <p>
              We&apos;ve marked {noted} {noted > 1 ? "entries" : "entry"} for {dateLong} on this device. Online booking isn&apos;t open yet, so nothing was
              charged and no confirmation email was sent.
            </p>
          </div>
          <button type="button" className="btn btn-line" style={{ height: 52 }} onClick={() => setNoted(null)}>Add more entries</button>
        </>
      ) : left > 0 ? (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 15, fontWeight: 500 }} id="qty-label">{label}</span>
            <div className="stepper" role="group" aria-labelledby="qty-label">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Fewer">−</button>
              <output aria-live="polite">{qty}</output>
              <button type="button" onClick={() => setQty((q) => Math.min(maxQty, q + 1))} disabled={qty >= maxQty} aria-label="More">+</button>
            </div>
          </div>
          <div className="total-row"><span className="muted">Total</span><span style={{ fontWeight: 500 }}>{money(price * qty)}</span></div>
          <button
            type="button" className="btn btn-ink btn-block"
            onClick={() => { addEntries(slug, qty); setNoted(qty); setQty(1); toast(`Noted for ${name}. Booking opens soon.`); }}
          >
            Register now
          </button>
          <p className="muted" style={{ fontSize: 13, textAlign: "center" }}>Preview only: booking opens soon. Nothing is charged.</p>
        </>
      ) : (
        <p className="note">This event is full.</p>
      )}
    </aside>
  );
}
