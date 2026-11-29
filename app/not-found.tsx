import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="container" style={{ textAlign: "center", maxWidth: 640 }}>
        <span className="eyebrow">404</span>
        <h1>This page has left the field.</h1>
        <p className="lede" style={{ margin: "18px auto 30px" }}>The page you were looking for doesn&apos;t exist or has moved.</p>
        <div className="hero-actions" style={{ justifyContent: "center" }}>
          <Link href="/" className="btn btn-primary">Back home</Link>
          <Link href="/search" className="btn btn-ghost">Search the site</Link>
        </div>
      </div>
    </section>
  );
}
