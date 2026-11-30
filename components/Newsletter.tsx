"use client";

import { useState } from "react";
import { useShop } from "./ShopProvider";

/** Newsletter form from the design. There's no mailing list yet, so nothing is stored and the message says so. */
export function Newsletter() {
  const { toast } = useShop();
  const [email, setEmail] = useState("");
  return (
    <form
      className="newsletter"
      onSubmit={(e) => {
        e.preventDefault();
        if (!/^\S+@\S+\.\S+$/.test(email)) return toast("Please enter a valid email");
        setEmail("");
        toast("Thanks. Sign-up isn't live yet, so we haven't stored your email.");
      }}
    >
      <label htmlFor="newsletter-email" className="sr-only">Email</label>
      <input id="newsletter-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email for race-day notes" autoComplete="email" />
      <button type="submit">Subscribe</button>
    </form>
  );
}
