import Link from "next/link";

export default function NotFound() {
  return (
    <section className="edge" style={{ paddingTop: 4 }}>
      <div className="wrap-wide cta">
        <p className="eyebrow">404</p>
        <h1 className="display" style={{ fontSize: "clamp(44px, 6vw, 88px)", letterSpacing: "-0.05em", lineHeight: 1 }}>Off the course</h1>
        <p>The page you were looking for doesn&apos;t exist or has moved.</p>
        <div className="hero-actions">
          <Link href="/" className="btn btn-ink">Back home</Link>
          <Link href="/search" className="btn btn-line">Search the site</Link>
        </div>
      </div>
    </section>
  );
}
