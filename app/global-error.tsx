"use client";

// Last-resort error page, for when the main layout itself fails (so there's no header, footer or
// sign-in). It has to bring its own <html> and <body>, and keeps its styles inline so it works
// even if nothing else loads.
import { useEffect } from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Site error:", error);
  }, [error]);

  return (
    <html lang="en-GB">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "#faf8f4", color: "#15170f", fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif" }}>
        <title>Something went wrong | Podium</title>
        <main style={{ maxWidth: 520, textAlign: "center" }}>
          <p style={{ fontSize: 24, letterSpacing: "-0.03em", margin: "0 0 40px" }}>podium</p>
          <p style={{ fontSize: 13, letterSpacing: "0.12em", textTransform: "uppercase", color: "#5e635f", margin: 0 }}>500 · Something went wrong</p>
          <h1 style={{ fontSize: "clamp(40px, 8vw, 64px)", fontWeight: 300, letterSpacing: "-0.04em", lineHeight: 1.05, margin: "16px 0" }}>Hit the wall.</h1>
          <p style={{ fontSize: 17, lineHeight: 1.55, color: "#5e635f", margin: "0 0 32px" }}>
            Something went wrong on our side and the site couldn&apos;t load. It&apos;s not you. Please try again in a moment.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button type="button" onClick={reset} style={{ padding: "14px 26px", borderRadius: 999, border: 0, background: "#15170f", color: "#faf8f4", fontSize: 15, fontWeight: 500, cursor: "pointer" }}>Try again</button>
            {/* A plain link, so it does a full reload even if the app is broken. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" style={{ padding: "14px 26px", borderRadius: 999, border: "1px solid rgb(21 23 15 / 0.2)", color: "#15170f", fontSize: 15, fontWeight: 500, textDecoration: "none" }}>Back home</a>
          </div>
          {error.digest && <p style={{ marginTop: 32, fontSize: 12, color: "#5e635f" }}>Error reference: {error.digest}</p>}
        </main>
      </body>
    </html>
  );
}
