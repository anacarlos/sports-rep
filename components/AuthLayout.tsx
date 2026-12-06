import { Media } from "@/components/Media";
import { getEvent } from "@/lib/catalog";

/** Photo on one side, Clerk's sign-in or sign-up box on the other. */
export function AuthLayout({ pill, quote, children }: { pill: string; quote: string; children: React.ReactNode }) {
  const photo = getEvent("ridgeline-trail-30k")?.photo;
  return (
    <section className="edge auth-page">
      <div className="auth-grid">
        <Media tone={3} photo={photo} credit className="auth-media" sizes="(max-width: 900px) 100vw, 50vw" priority>
          <div className="hero-shade" />
          <div className="auth-media-copy">
            <p className="glass-pill">{pill}</p>
            <p className="auth-quote">{quote}</p>
          </div>
        </Media>
        <div className="auth-side">{children}</div>
      </div>
    </section>
  );
}
