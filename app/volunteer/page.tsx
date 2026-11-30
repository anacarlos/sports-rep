import type { Metadata } from "next";
import Link from "next/link";
import { Media } from "@/components/Media";
import { VolunteerForm } from "@/components/VolunteerForm";
import { eventDate, filterEvents, getEvent } from "@/lib/catalog";
import { PERKS, ROLES, STEPS } from "@/lib/volunteer";

export const metadata: Metadata = {
  title: "Volunteer",
  description: "Help at a Podium event: marshal a course, run a water station or hand out medals at the finish. Roles, what you get and how to sign up.",
  alternates: { canonical: "/volunteer" },
};

type SP = Promise<{ event?: string }>;

export default async function VolunteerPage({ searchParams }: { searchParams: SP }) {
  const { event } = await searchParams;
  const upcoming = filterEvents({});
  const chosen = event && getEvent(event) ? event : undefined;
  const photo = getEvent("coastal-half-marathon")?.photo;

  return (
    <>
      <section className="wrap page-top" style={{ paddingBottom: 0 }}>
        <div className="vol-intro">
          <div className="page-intro" data-reveal="" style={{ marginBottom: 0 }}>
            <Link href="/events" className="back" style={{ marginBottom: 24 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
              All events
            </Link>
            <p className="eyebrow">Volunteer</p>
            <h1 className="display h-page">Be part of the day</h1>
            <p className="lede">Every Podium event runs on volunteers: the marshal at the tricky turn, the cheer at the water station, the medal at the finish. Give a morning, meet good people and see sport at its best.</p>
            <div className="hero-actions" style={{ justifyContent: "flex-start", marginTop: 28 }}>
              <a href="#sign-up" className="btn btn-ink">Sign up to volunteer</a>
              <a href="#roles" className="btn btn-line">See the roles</a>
            </div>
          </div>
          <Media tone={1} photo={photo} credit className="vol-photo" sizes="(max-width: 860px) 100vw, 45vw" priority />
        </div>
      </section>

      <section className="wrap section" aria-labelledby="perks-title" style={{ paddingBottom: 0 }}>
        <div className="head-row" data-reveal="">
          <div><p className="eyebrow">What you get</p><h2 id="perks-title" className="display h-section">Thanks for your time</h2></div>
        </div>
        <ul className="vol-perks" data-reveal="">
          {PERKS.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}
        </ul>
      </section>

      <section id="roles" className="wrap section" aria-labelledby="roles-title" style={{ paddingBottom: 0 }}>
        <div className="head-row" data-reveal="">
          <div><p className="eyebrow">Roles</p><h2 id="roles-title" className="display h-section">Find your place</h2></div>
          <p className="muted" style={{ fontSize: 14, maxWidth: 360 }}>No experience needed, except for water safety. We&apos;ll brief you before your shift.</p>
        </div>
        <ul className="vol-roles" data-reveal="">
          {ROLES.map((r) => (
            <li key={r.id} className="vol-role">
              <h3 className="h-card">{r.title}</h3>
              <p>{r.text}</p>
              <div className="vol-tags">
                <span className="pill">{r.hours}</span>
                <span className="pill">{r.where}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section" aria-labelledby="how-title" style={{ paddingBottom: 0 }}>
        <div className="head-row" data-reveal="">
          <div><p className="eyebrow">How it works</p><h2 id="how-title" className="display h-section">Three simple steps</h2></div>
        </div>
        <ol className="vol-steps" data-reveal="">
          {STEPS.map(([t, d], i) => <li key={t}><span className="vol-step-n" aria-hidden="true">{i + 1}</span><b>{t}</b><span>{d}</span></li>)}
        </ol>
      </section>

      <section id="sign-up" className="wrap section" aria-labelledby="signup-title">
        <div className="vol-signup">
          <div data-reveal="">
            <p className="eyebrow">Sign up</p>
            <h2 id="signup-title" className="display h-section">Volunteer with us</h2>
            <p className="lede">Tell us which event and role you&apos;d like. Volunteer sign-up isn&apos;t open yet, so for now nothing you enter is sent or saved.</p>
          </div>
          <VolunteerForm
            initialEvent={chosen}
            events={upcoming.map((e) => ({ value: e.slug, label: `${e.name} · ${e.city}, ${eventDate(e).short}` }))}
            roles={ROLES.map((r) => ({ value: r.id, label: r.title }))}
          />
        </div>
      </section>
    </>
  );
}
