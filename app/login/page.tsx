import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { Media } from "@/components/Media";
import { getEvent } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Sign in or create an account",
  description: "Sign in to Podium or create an account to keep your bag, event entries and reviews together.",
  alternates: { canonical: "/login" },
  robots: { index: false },
};

export default function LoginPage() {
  const photo = getEvent("ridgeline-trail-30k")?.photo;
  return (
    <section className="edge auth-page">
      <div className="auth-grid">
        <Media tone={3} photo={photo} credit className="auth-media" sizes="(max-width: 900px) 100vw, 50vw" priority>
          <div className="hero-shade" />
          <div className="auth-media-copy">
            <p className="glass-pill">Accounts are coming soon</p>
            <p className="auth-quote">Until then, you can still browse, keep a bag on this device and note event entries without an account.</p>
          </div>
        </Media>
        <div className="auth-side">
          <AuthForm />
        </div>
      </div>
    </section>
  );
}
