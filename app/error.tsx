"use client";

// Custom 500 page: shown when something goes wrong while loading a page (for example the database
// is down). The header and footer stay, and "Try again" reloads just this page.
import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Page error:", error);
  }, [error]);

  return (
    <section className="edge" style={{ paddingTop: 4 }} aria-labelledby="err-title">
      <title>Something went wrong | Podium</title>
      <div className="hero hero-404">
        <div className="hero-shade" />
        <div className="hero-copy">
          <span className="glass-pill">500 · Something went wrong</span>
          <h1 id="err-title">Hit the wall.</h1>
          <p>Something went wrong on our side while loading this page. It&apos;s not you. Try again, or head back home.</p>
          <div className="hero-actions">
            <button type="button" className="btn btn-ink" onClick={reset}>Try again</button>
            <Link href="/" className="btn btn-glass">Back home</Link>
          </div>
          {/* A reference we can find in the server logs, without showing the error itself. */}
          {error.digest && <p className="err-ref">Error reference: {error.digest}</p>}
        </div>
      </div>
    </section>
  );
}
