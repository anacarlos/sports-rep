"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { subscribe } from "@/app/actions";

type Field = "first" | "last" | "email";
type Errors = Partial<Record<Field, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FIELDS: { key: Field; label: string; props: React.InputHTMLAttributes<HTMLInputElement> }[] = [
  { key: "first", label: "First name", props: { autoComplete: "given-name", maxLength: 40 } },
  { key: "last", label: "Last name", props: { autoComplete: "family-name", maxLength: 40 } },
  { key: "email", label: "Email address", props: { type: "email", inputMode: "email", autoComplete: "email", maxLength: 254 } },
];

/**
 * Newsletter band: first name, last name and email in one pill, with Subscribe.
 * Sign-ups are saved in Supabase by the `subscribe` server action.
 */
export function Newsletter() {
  const [values, setValues] = useState<Record<Field, string>>({ first: "", last: "", email: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState("");
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const uid = useId();

  const update = (k: Field) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
    if (done) setDone("");
    if (failed) setFailed(false);
  };

  function showErrors(next: Errors) {
    setErrors(next);
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const website = String(new FormData(e.currentTarget).get("website") ?? "");
    const next: Errors = {};
    if (!values.first.trim()) next.first = "Please add your first name.";
    if (!values.last.trim()) next.last = "Please add your last name.";
    if (!EMAIL.test(values.email.trim())) next.email = "Please submit a valid email address, like name@example.com.";
    setDone("");
    setFailed(false);
    if (Object.keys(next).length) return showErrors(next);
    setErrors({});
    setPending(true);
    try {
      const res = await subscribe({ ...values, website });
      if (res.ok) {
        setDone(`Thanks, ${values.first.trim()}. You're on the demo list. No emails will be sent.`);
        setValues({ first: "", last: "", email: "" });
      } else if (res.errors) showErrors(res.errors);
      else setFailed(true);
    } catch {
      setFailed(true); // Offline, or the server didn't answer.
    } finally {
      setPending(false);
    }
  }

  const shown = FIELDS.filter((f) => errors[f.key]);

  return (
    <section className="nl-band" aria-labelledby={`${uid}-title`}>
      <div className="nl-inner">
        <div>
          <h2 id={`${uid}-title`} className="nl-title">Subscribe to race-day notes</h2>
          <p className="nl-sub">New pieces, event openings and training tips from Podium, once a month.</p>
          <p className="nl-sub nl-demo"><strong>Podium is a demo site.</strong> Sign-ups are saved but no emails are sent, and the list may be cleared at any time. Please use made-up details, not your real ones. See our <Link href="/privacy">privacy policy</Link>.</p>
        </div>
        <div>
          <form ref={formRef} onSubmit={onSubmit} noValidate>
            <div className="hp" aria-hidden="true"><label htmlFor={`${uid}-site`}>Website</label><input id={`${uid}-site`} name="website" tabIndex={-1} autoComplete="off" /></div>
            <div className="nl-pill">
              {FIELDS.map(({ key, label, props }) => (
                <div key={key} className={`nl-field nl-${key}`}>
                  <label htmlFor={`${uid}-${key}`} className="sr-only">{label}</label>
                  <input
                    id={`${uid}-${key}`} name={key} placeholder={label} value={values[key]} readOnly={pending} onChange={update(key)}
                    aria-invalid={!!errors[key] || undefined} aria-describedby={errors[key] ? `${uid}-${key}-err` : undefined}
                    // Password managers add attributes to inputs before React loads; ignore those differences.
                    suppressHydrationWarning
                    {...props}
                  />
                </div>
              ))}
              <button type="submit" className="nl-submit" aria-disabled={pending || undefined}>{pending ? "Saving…" : "Subscribe"}</button>
            </div>
            {shown.length > 0 && (
              <ul className="nl-errors">
                {shown.map((f) => <li key={f.key} id={`${uid}-${f.key}-err`}>{errors[f.key]}</li>)}
              </ul>
            )}
          </form>
          <div role="status" aria-live="polite">
            {done && <p className="nl-done">{done}</p>}
            {failed && <p className="nl-done">Sorry, we couldn&apos;t save your details. Please try again in a moment.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
