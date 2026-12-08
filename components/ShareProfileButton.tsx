"use client";

import { useState } from "react";

/** Shares the profile link: the phone's share sheet where there is one, otherwise copies it. */
export function ShareProfileButton({ name, path }: { name: string; path: string }) {
  const [msg, setMsg] = useState("");

  async function share() {
    const url = new URL(path, window.location.origin).toString();
    try {
      if (navigator.share) {
        await navigator.share({ title: `${name} on Podium`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setMsg("Link copied");
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return; // They closed the share sheet.
      setMsg("Couldn't copy. Copy the address from the address bar instead.");
    }
    setTimeout(() => setMsg(""), 3000);
  }

  return (
    <span className="pp-share">
      <button type="button" className="btn btn-ghost" onClick={share}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></svg>
        Share profile
      </button>
      <span className="pp-share-msg" role="status" aria-live="polite">{msg}</span>
    </span>
  );
}
