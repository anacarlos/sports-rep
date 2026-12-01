"use client";

import { useId, useRef, useState } from "react";
import { ReadUrl } from "./UrlState";

type Option = { value: string; label: string };
type Errors = Partial<Record<"name" | "email" | "event" | "role", string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Volunteer sign-up. Sign-up isn't open yet, so after the checks pass nothing is sent
 * or stored, and the message says so.
 */
export function VolunteerForm({ events, roles }: { events: Option[]; roles: Option[] }) {
  const eventRef = useRef<HTMLSelectElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const uid = useId();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const next: Errors = {};
    if (!String(f.get("name") ?? "").trim()) next.name = "Add your name.";
    if (!EMAIL.test(String(f.get("email") ?? "").trim())) next.email = "Enter an email address like name@example.com.";
    if (!f.get("event")) next.event = "Choose an event, or Any event.";
    if (!f.get("role")) next.role = "Choose a role, or Wherever I'm needed.";
    setErrors(next);
    if (Object.keys(next).length) {
      setDone("");
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    const first = String(f.get("name")).trim().split(/\s+/)[0];
    e.currentTarget.reset();
    setDone(`Thank you, ${first}. Volunteer sign-up isn't open yet, so we haven't saved your details or sent anything. Please check back closer to the event.`);
    requestAnimationFrame(() => statusRef.current?.focus());
  }

  const field = (key: keyof Errors) => ({
    "aria-invalid": !!errors[key] || undefined,
    "aria-describedby": errors[key] ? `${uid}-${key}-err` : undefined,
  });
  const err = (key: keyof Errors) => errors[key] && <p id={`${uid}-${key}-err`} className="field-error">{errors[key]}</p>;

  return (
    <div className="vol-form-card">
      {/* /volunteer?event=slug (from an event page) picks that event. */}
      <ReadUrl onRead={(u) => { const e = u.get("event"); if (e && eventRef.current && events.some((o) => o.value === e)) eventRef.current.value = e; }} />
      <form ref={formRef} onSubmit={onSubmit} noValidate className="auth-form">
        <div className="vol-two">
          <div>
            <label htmlFor={`${uid}-name`} className="auth-label">Name</label>
            <input id={`${uid}-name`} name="name" className="field-input" autoComplete="name" maxLength={60} {...field("name")} />
            {err("name")}
          </div>
          <div>
            <label htmlFor={`${uid}-email`} className="auth-label">Email</label>
            <input id={`${uid}-email`} name="email" type="email" inputMode="email" className="field-input" autoComplete="email" {...field("email")} />
            {err("email")}
          </div>
        </div>
        <div className="vol-two">
          <div>
            <label htmlFor={`${uid}-event`} className="auth-label">Event</label>
            <select ref={eventRef} id={`${uid}-event`} name="event" className="field-input vol-select" defaultValue="" {...field("event")}>
              <option value="" disabled>Choose an event</option>
              <option value="any">Any event</option>
              {events.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            {err("event")}
          </div>
          <div>
            <label htmlFor={`${uid}-role`} className="auth-label">Role</label>
            <select id={`${uid}-role`} name="role" className="field-input vol-select" defaultValue="" {...field("role")}>
              <option value="" disabled>Choose a role</option>
              <option value="any">Wherever I&apos;m needed</option>
              {roles.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            {err("role")}
          </div>
        </div>
        <div>
          <label htmlFor={`${uid}-notes`} className="auth-label">Anything we should know? <span className="muted">(optional)</span></label>
          <textarea id={`${uid}-notes`} name="notes" className="field-text" rows={3} maxLength={500} placeholder="Qualifications, access needs, or who you'd like to volunteer with" />
        </div>
        <button type="submit" className="btn btn-ink btn-block">Sign up to volunteer</button>
        <p className="muted" style={{ margin: 0, fontSize: 13 }}>Volunteers need to be 16 or over. Under 18s need a parent or guardian&apos;s permission.</p>
      </form>
      <div ref={statusRef} tabIndex={-1} role="status" aria-live="polite" className="auth-status">
        {done && <p className="noted-msg">{done}</p>}
      </div>
    </div>
  );
}
