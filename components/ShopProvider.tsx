"use client";

// Browser-side state: the bag, toasts and event sign-ups, kept on this device.
// Checkout sends the bag to Stripe in test mode (app/checkout/actions.ts). Events can't be booked yet.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { startCheckout } from "@/app/checkout/actions";
import { getProduct, money } from "@/lib/catalog";
import { LegalNote } from "./LegalNote";
import { Media } from "./Media";

export type BagItem = { id: string; slug: string; colour: string; size: string; qty: number };

type Shop = {
  bag: BagItem[];
  bagCount: number;
  addToBag: (item: Omit<BagItem, "id" | "qty">) => void;
  removeFromBag: (id: string) => void;
  clearBag: () => void;
  /** True once the saved bag has been restored. */
  ready: boolean;
  openBag: () => void;
  toast: (message: string) => void;
  entries: Record<string, number>;
  addEntries: (eventSlug: string, qty: number) => void;
};

const ShopContext = createContext<Shop | null>(null);
const KEY = "podium-preview-v1";

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside <ShopProvider>");
  return ctx;
}

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const [bag, setBag] = useState<BagItem[]>([]);
  const [entries, setEntries] = useState<Record<string, number>>({});
  const [message, setMessage] = useState("");
  const [bagOpen, setBagOpen] = useState(false);
  const [restored, setRestored] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Restore after hydration so server and client first render match.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
      if (Array.isArray(saved.bag)) setBag(saved.bag);
      if (saved.entries && typeof saved.entries === "object") setEntries(saved.entries);
    } catch {}
    setRestored(true);
  }, []);
  // Only save once the restored state has rendered, so the empty initial state never overwrites it.
  useEffect(() => {
    if (restored) localStorage.setItem(KEY, JSON.stringify({ bag, entries }));
  }, [restored, bag, entries]);

  const toast = useCallback((m: string) => {
    clearTimeout(timer.current);
    setMessage(m);
    timer.current = setTimeout(() => setMessage(""), 2600);
  }, []);

  const addToBag = useCallback((item: Omit<BagItem, "id" | "qty">) => {
    const id = `${item.slug}|${item.colour}|${item.size}`;
    setBag((b) => (b.some((x) => x.id === id) ? b.map((x) => (x.id === id ? { ...x, qty: x.qty + 1 } : x)) : [...b, { ...item, id, qty: 1 }]));
  }, []);

  const clearBag = useCallback(() => setBag([]), []);

  const value: Shop = {
    bag,
    bagCount: bag.reduce((n, x) => n + x.qty, 0),
    addToBag,
    removeFromBag: (id) => setBag((b) => b.filter((x) => x.id !== id)),
    clearBag,
    ready: restored,
    openBag: () => setBagOpen(true),
    toast,
    entries,
    addEntries: (slug, qty) => setEntries((e) => ({ ...e, [slug]: (e[slug] ?? 0) + qty })),
  };

  return (
    <ShopContext.Provider value={value}>
      {children}
      <div role="status" aria-live="polite" className="sr-only">{message}</div>
      {message && <div className="toast" aria-hidden="true">{message}</div>}
      {bagOpen && <BagDrawer onClose={() => setBagOpen(false)} />}
    </ShopContext.Provider>
  );
}

function BagDrawer({ onClose }: { onClose: () => void }) {
  const { bag, removeFromBag } = useShop();
  const closeRef = useRef<HTMLButtonElement>(null);
  const total = bag.reduce((s, x) => s + (getProduct(x.slug)?.price ?? 0) * x.qty, 0);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState("");

  async function checkout() {
    setOpening(true);
    setError("");
    const lines = bag.filter((x) => getProduct(x.slug)).map(({ slug, colour, size, qty }) => ({ slug, colour, size, qty }));
    const res = await startCheckout(lines).catch(() => ({ error: "Sorry, the payment page couldn't be opened. Please try again in a moment." }));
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

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-labelledby="bag-title">
        <div className="drawer-head">
          <h2 id="bag-title" className="h-card">Your bag</h2>
          <button ref={closeRef} type="button" className="icon-circle" onClick={onClose} aria-label="Close bag">×</button>
        </div>
        {bag.length === 0 ? (
          <p className="muted">Nothing here yet.{" "}<Link href="/products" onClick={onClose} style={{ textDecoration: "underline" }}>Browse the collection</Link>.</p>
        ) : (
          <>
            <ul className="bag-list">
              {bag.map((x) => {
                const p = getProduct(x.slug);
                if (!p) return null;
                return (
                  <li key={x.id} className="bag-item">
                    <Media tone={p.tone} photo={p.photo} decorative ratio={1} sizes="64px" />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 500, fontSize: 15 }}>{p.name}</div>
                      <div className="muted" style={{ fontSize: 13 }}>{x.colour} · {x.size} · Qty {x.qty}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 15 }}>{money(p.price * x.qty)}</div>
                      <button type="button" onClick={() => removeFromBag(x.id)} aria-label={`Remove ${p.name} from bag`}>Remove</button>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="total-row"><span className="muted">Total</span><span style={{ fontWeight: 500 }}>{money(total)}</span></div>
            {error && <p className="bag-error" role="alert">{error}</p>}
            <button type="button" className="btn btn-ink btn-block" onClick={checkout} disabled={opening}>{opening ? "Opening secure checkout…" : "Checkout"}</button>
            <LegalNote action="paying" refunds />
          </>
        )}
        <p className="note" style={{ marginTop: "auto" }}>Podium is a demo shop: payments are practice only and nothing is sent. At checkout, use the test card 4242 4242 4242 4242 with any future date and any CVC, never a real card.</p>
      </aside>
    </>
  );
}
